// No network or clipboard access. Simulate copying and the manual fallback.
const test=require('node:test'), assert=require('node:assert/strict');
const vm=require('node:vm'), fs=require('node:fs');
function fixture(blocked=false) {
  let copied='';
  const fields={};
  function get(id){
    if(!fields[id])fields[id]={
      value:'',valid:true,open:false,addEventListener(type,fn){this[type]=fn},
      reportValidity(){return this.valid},focus(){this.focused=true},select(){this.selected=true},
      setSelectionRange(a,b){this.range=[a,b]}
    };
    return fields[id];
  }
  get('agent-prompt').value='每天 09:00 读取 https://shuijing.win/index.xml';
  get('check-time').value='09:00';
  get('feed-url').value='https://shuijing.win/index.xml';
  vm.runInNewContext(fs.readFileSync(__dirname+'/subscribe.js','utf8'),{
    document:{getElementById:get},location:{origin:'https://shuijing.win'},
    navigator:{clipboard:{async writeText(value){if(blocked)throw new Error();copied=value}}}
  });
  return {get,copied:()=>copied};
}
test('Time changes regenerate the original prompt, then copy only the requested value',async()=>{
  const {get,copied}=fixture();
  for(const value of ['14:20','08:30']){
    get('check-time').value=value;get('check-time').input();
    get('copy-prompt').onclick();await Promise.resolve();
    assert.equal(copied(),'每天 '+value+' 读取 https://shuijing.win/index.xml');
  }
  get('copy-feed').onclick();await Promise.resolve();
  assert.equal(copied(),'https://shuijing.win/index.xml');
});
test('If clipboard writes are unavailable the exact prompt is visible and selected',async()=>{
  const {get,copied}=fixture(true);
  get('copy-prompt').onclick();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(copied(),'');
  assert.ok(get('prompt-preview').open);
  assert.ok(get('agent-prompt').selected);
  assert.equal(get('agent-prompt').range[1],get('agent-prompt').value.length);
  assert.match(get('copy-result').textContent,/手动复制/);
});
