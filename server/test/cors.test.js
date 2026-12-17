import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
/* env must be set BEFORE the app is imported (host variables beat .env) */
process.env.CLIENT_ORIGIN='https://toolverse.netlify.app/, https://*--toolverse.netlify.app';
process.env.FX_API_URL='https://fx.example.test/latest/';
const {default:app}=await import('../src/app.js');
const {cfg}=await import('../src/config.js');
let server,base;
before(()=>new Promise(done=>{server=app.listen(0,()=>{base=`http://127.0.0.1:${server.address().port}`;done()})}));
after(()=>server.close());
const acao=async origin=>(await fetch(base+'/api/health',{headers:{origin}})).headers.get('access-control-allow-origin');
test('Netlify origin is allowed (trailing slash in .env is tolerated)',async()=>{
  assert.equal(await acao('https://toolverse.netlify.app'),'https://toolverse.netlify.app');
});
test('Netlify deploy-preview wildcard is allowed',async()=>{
  assert.equal(await acao('https://deploy-12--toolverse.netlify.app'),'https://deploy-12--toolverse.netlify.app');
});
test('unknown or look-alike origins get no CORS header',async()=>{
  for(const o of['https://evil.example','https://toolverse.netlify.app.evil.example','https://x--toolverse.netlify.app.evil.example'])
    assert.equal(await acao(o),null,o);
});
test('API responses can be read cross-origin',async()=>{
  assert.equal((await fetch(base+'/api/health')).headers.get('cross-origin-resource-policy'),'cross-origin');
});
test('upstream URLs come from .env and are normalised',()=>{
  assert.equal(cfg.urls.fx,'https://fx.example.test/latest');
  assert.match(cfg.urls.prayer,/^https:\/\//);
});
