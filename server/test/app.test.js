import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
let server,base;
before(()=>new Promise(done=>{server=app.listen(0,()=>{base=`http://127.0.0.1:${server.address().port}`;done()})}));
after(()=>server.close());
test('health responds with security headers',async()=>{
  const r=await fetch(base+'/api/health');
  assert.equal(r.status,200);
  assert.match(r.headers.get('content-security-policy'),/default-src 'self'/);
  assert.equal(r.headers.get('x-powered-by'),null);
});
test('invalid input is rejected',async()=>{
  for(const p of ['/api/weather?lat=999&lon=0','/api/news?category=nope','/api/geocode?q=a'])
    assert.equal((await fetch(base+p)).status,400,p);
});
test('missing files and API routes return 404',async()=>{
  for(const p of ['/assets/nonexistent.js','/api/nope'])
    assert.equal((await fetch(base+p)).status,404,p);
});
test('prayer month falls back to daily timings when AlAdhan calendar returns 500',async()=>{
  const originalFetch=globalThis.fetch,calls=[];
  globalThis.fetch=async(input,init)=>{
    const url=String(input);
    if(url.startsWith(base))return originalFetch(input,init);
    calls.push(url);
    if(url.includes('/calendar/2027/2?'))
      return new Response(JSON.stringify({code:500,status:'SERVER_ERROR'}),{status:500,headers:{'content-type':'application/json'}});
    return new Response(JSON.stringify({data:{timings:{Fajr:'05:00 (PKT)',Maghrib:'18:00 (PKT)'}}}),{status:200,headers:{'content-type':'application/json'}});
  };
  try{
    const r=await fetch(base+'/api/prayer?lat=31.5497&lon=74.3436&year=2027&month=2&method=1');
    assert.equal(r.status,200);
    const map=await r.json();
    assert.equal(Object.keys(map).length,28);
    assert.deepEqual(map['2027-02-01'],{Fajr:'05:00',Maghrib:'18:00'});
    assert.equal(calls.filter(url=>url.includes('/timings/')).length,28);
  }finally{globalThis.fetch=originalFetch}
});
