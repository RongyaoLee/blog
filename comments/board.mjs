// Only visitor overrides are stored. The white background and the original
// illustration live in the client. A null color restores that original pixel.
const width=1024, height=768, side=16, maxPixels=128, pageSize=64;
const replayWindow=24*60*60*1000;
const schema=[
  `CREATE TABLE IF NOT EXISTS board_tiles(
    revision INTEGER PRIMARY KEY AUTOINCREMENT,
    tile INTEGER NOT NULL UNIQUE,
    colors TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS board_writes(
    id TEXT PRIMARY KEY,
    signature TEXT NOT NULL,
    expires INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS board_expiry ON board_writes(expires)'
];
const ready=new WeakMap();
async function initialize(db){
  if(!ready.has(db)){
    ready.set(db,db.batch(schema.map(sql=>db.prepare(sql))).catch(e=>{
      ready.delete(db);
      throw e;
    }));
  }
  await ready.get(db);
}

// Store one sparse JSON object per touched tile, with absolute cell numbers
// as keys. JSON merge patch deletes nulls, so -1 is the durable eraser marker.
function tilesFor(pixels){
  if(!Array.isArray(pixels)||!pixels.length||pixels.length>maxPixels)return null;
  const tiles=Object.create(null);
  for(const pair of pixels){
    if(!Array.isArray(pair)||pair.length!==2)return null;
    const [index,color]=pair;
    if(!Number.isSafeInteger(index)||index<0||index>=width*height)return null;
    if(color!==null&&(!Number.isSafeInteger(color)||color<0||color>0xffffff))return null;
    const tile=Math.floor(index/(width*side))*(width/side)+Math.floor(index%width/side);
    const cells=tiles[tile]??=Object.create(null);
    if(Object.hasOwn(cells,index))return null;
    cells[index]=color??-1;
  }
  return JSON.stringify(tiles);
}

async function changes(db,since){
  await initialize(db);
  const {results}=await db.prepare(
    'SELECT revision,colors FROM board_tiles WHERE revision>? ORDER BY revision LIMIT ?'
  ).bind(since,pageSize+1).all();
  const pixels=[];
  let cursor=since;
  for(const {revision,colors} of results.slice(0,pageSize)){
    for(const [index,color] of Object.entries(JSON.parse(colors))){
      pixels.push([Number(index),color===-1?null:color]);
    }
    cursor=revision;
  }
  return {pixels,cursor,more:results.length>pageSize};
}

// One atomic merge, never a read/modify/write in JS. Replacing a tile allocates
// a new unique revision even for simultaneous edits. A tile updated during a
// paginated read is therefore always reachable using the last GET cursor.
const paint=`INSERT OR REPLACE INTO board_tiles(tile,colors)
  SELECT CAST(p.key AS INTEGER),json_patch(coalesce(t.colors,'{}'),p.value)
  FROM json_each(?) p LEFT JOIN board_tiles t ON t.tile=CAST(p.key AS INTEGER)
  WHERE NOT EXISTS (SELECT 1 FROM board_writes WHERE id=?)
    AND t.colors IS NOT json_patch(coalesce(t.colors,'{}'),p.value)`;

async function save(db,tiles,id,send,error){
  await initialize(db);
  if(!id){
    await db.prepare(paint).bind(tiles,null).run();
    return send({ok:true});
  }
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(tiles));
  const signature=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  const now=Date.now();
  // All four operations commit or roll back as a single D1 transaction. Keep
  // only a short-lived receipt so a retry cannot overwrite a newer drawing.
  const [,,inserted,receipt]=await db.batch([
    db.prepare(`DELETE FROM board_writes WHERE id IN
      (SELECT id FROM board_writes WHERE expires<=? ORDER BY expires LIMIT 64)
      OR (id=? AND expires<=?)`).bind(now,id,now),
    db.prepare(paint).bind(tiles,id),
    db.prepare('INSERT OR IGNORE INTO board_writes(id,signature,expires) VALUES(?,?,?) RETURNING id')
      .bind(id,signature,now+replayWindow),
    db.prepare('SELECT signature FROM board_writes WHERE id=?').bind(id)
  ]);
  if(receipt.results[0]?.signature!==signature)return error('保存编号重复，请重新同步画板。',409);
  return send(inserted.results.length?{ok:true}:{ok:true,duplicate:true});
}

export async function handleBoard(req,env,{params,send,error,readBody,maxBytes}){
  if(params.get('board')!=='1'||params.getAll('board').length!==1||
     params.getAll('since').length>1||req.headers.has('Authorization')||
     [...params.keys()].some(k=>k!=='board'&&k!=='since'))return error('画板请求无效。');
  if(req.method==='GET'){
    const raw=params.get('since')??'0';
    if(!/^(0|[1-9]\d{0,15})$/.test(raw)||!Number.isSafeInteger(Number(raw)))return error('同步位置无效。');
    return send(await changes(env.DB,Number(raw)));
  }
  if(params.has('since'))return error('画板请求无效。');
  if(req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return error('请求格式无效。',415);
  const length=req.headers.get('Content-Length');
  if(length!==null&&!/^\d+$/.test(length))return error('请求长度无效。');
  if(Number(length)>maxBytes)return error('画板请求过大。',413);
  const body=await readBody(req.body);
  if(body===null)return error('画板请求过大。',413);
  let data;
  try{data=JSON.parse(body)}catch{return error('画板请求无效。')}
  if(!data||Object.keys(data).some(k=>k!=='pixels'&&k!=='id')||
     (Object.hasOwn(data,'id')&&(typeof data.id!=='string'||!/^[0-9a-f]{32}$/.test(data.id))))
    return error('画板请求无效。');
  const tiles=tilesFor(data.pixels);
  if(!tiles)return error('每次只能保存 1 到 128 个不同的有效像素。');
  const key='board:'+(req.headers.get('CF-Connecting-IP')||'unknown');
  if(!(await (env.BOARD_LIMIT||env.POST_LIMIT).limit({key})).success){
    const response=send({error:'画得太快了，请稍后再保存。',retryAfter:60},429);
    response.headers.set('Retry-After','60');
    return response;
  }
  return save(env.DB,tiles,data.id,send,error);
}
