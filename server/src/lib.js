import {z} from 'zod';
export class AppError extends Error{constructor(status,message,upstreamStatus){super(message);this.status=status;if(upstreamStatus!==undefined)this.upstreamStatus=upstreamStatus}}
export const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
/* tiny in-memory TTL cache so upstream APIs are called rarely */
const store=new Map();
export function cached(key,ttlMs,fn){
  const hit=store.get(key);if(hit&&hit.exp>Date.now())return hit.v;
  const v=Promise.resolve().then(fn);store.set(key,{v,exp:Date.now()+ttlMs});
  v.catch(()=>store.delete(key));
  if(store.size>1000)store.delete(store.keys().next().value);return v}
/* fixed upstream hosts only, with a timeout; never forwards client-supplied URLs */
export async function getJson(url,{headers={},timeout=8000}={}){
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),timeout);
  try{const r=await fetch(url,{headers:{accept:'application/json',...headers},signal:ac.signal});
if(!r.ok){console.warn('Upstream error',r.status,url.split('?')[0],(await r.text()).slice(0,200));
  throw new AppError(502,'The data provider returned an error',r.status)}return await r.json()}
  catch(e){throw e instanceof AppError?e:new AppError(502,'The data provider is unavailable')}
  finally{clearTimeout(t)}}
export const parse=(schema,data)=>{const r=schema.safeParse(data);
  if(!r.success)throw new AppError(400,'Invalid request: '+r.error.issues.map(i=>`${i.path.join('.')} ${i.message}`).join(', '));return r.data};
const num=(a,b)=>z.coerce.number().min(a).max(b);
export const S={
  coords:z.object({lat:num(-90,90),lon:num(-180,180)}).strict(),
  geocode:z.object({q:z.string().trim().min(2).max(80)}).strict(),
  prayer:z.object({lat:num(-90,90),lon:num(-180,180),year:z.coerce.number().int().min(2020).max(2045),month:z.coerce.number().int().min(1).max(12),method:z.enum(['1','3']).default('1')}).strict(),
  news:z.object({category:z.enum(['general','business','entertainment','health','science','sports','technology']).default('general'),
    country:z.enum(['pk','us','gb','in','ae','au','ca']).default('pk'),page:z.coerce.number().int().min(1).max(20).default(1)}).strict(),
};
/* only allow http(s) links and https images in anything we pass to the browser */
export const safeUrl=(u,httpsOnly=false)=>{try{const x=new URL(u);return(httpsOnly?x.protocol==='https:':/^https?:$/.test(x.protocol))?x.href:null}catch{return null}};
const r2=n=>Math.round(n*100)/100;export{r2};
