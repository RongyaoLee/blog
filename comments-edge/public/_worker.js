// Secondary entrance to the same Worker. No database credentials, replicas or retries.
const hosts = new Set(['comments.shuijing.win','shuijing-comments-edge.pages.dev']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!hosts.has(url.hostname) || url.protocol !== 'https:') return new Response(null,{status:404});
    if (url.pathname === '/health' && request.method === 'GET') {
      // Measure an actual database read without exposing any visitor content.
      let ready=false;
      try {
        const res=await env.COMMENTS.fetch(new Request('https://shuijing.win/api/comments?topic=notes/guestbook'));
        ready=res.ok && Array.isArray((await res.json()).items);
      }catch{}
      return Response.json({ready},{status:ready?200:503,headers:{'Cache-Control':'no-store'}});
    }
    if (url.pathname !== '/comments') return new Response(null,{status:404});
    if (request.headers.get('Origin') !== 'https://shuijing.win') return new Response(null,{status:403});
    return env.COMMENTS.fetch(request);
  }
};
