import {Router} from 'express';
import {cfg} from './config.js';
import {AppError,wrap,cached,getJson,parse,S,safeUrl,r2} from './lib.js';
const api=Router(),MIN=6e4,HOUR=36e5;

api.get('/health',(req,res)=>res.json({status:'ok',uptime:Math.round(process.uptime()),time:new Date().toISOString()}));

api.get('/currency',wrap(async(req,res)=>{
  const d=await cached('fx',HOUR,()=>getJson('https://open.er-api.com/v6/latest/USD'));
  if(!d.rates)throw new AppError(502,'The data provider returned an error');
  res.json({rates:d.rates,time_last_update_unix:d.time_last_update_unix})}));

api.get('/weather',wrap(async(req,res)=>{
  const{lat,lon}=parse(S.coords,req.query),la=r2(lat),lo=r2(lon);
  res.json(await cached(`wx:${la}:${lo}`,10*MIN,()=>getJson(`https://api.open-meteo.com/v1/forecast?${new URLSearchParams({latitude:la,longitude:lo,
    current:'temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code',daily:'temperature_2m_max,temperature_2m_min,weather_code',timezone:'auto'})}`)))}));

api.get('/geocode',wrap(async(req,res)=>{
  const{q}=parse(S.geocode,req.query);
  const d=await cached('geo:'+q.toLowerCase(),24*HOUR,()=>getJson(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({name:q,count:1})}`));
  const c=d.results?.[0];if(!c)throw new AppError(404,'City not found');
  res.json({name:`${c.name}, ${c.country}`,lat:c.latitude,lon:c.longitude,tz:c.timezone})}));

api.get('/reverse',wrap(async(req,res)=>{
  const{lat,lon}=parse(S.coords,req.query),la=r2(lat),lo=r2(lon);
  const out=await cached(`rev:${la}:${lo}`,24*HOUR,async()=>{
    const[tz,nm]=await Promise.allSettled([
      getJson(`https://api.open-meteo.com/v1/forecast?${new URLSearchParams({latitude:la,longitude:lo,current:'temperature_2m',timezone:'auto'})}`),
      getJson(`https://api.bigdatacloud.net/data/reverse-geocode-client?${new URLSearchParams({latitude:la,longitude:lo,localityLanguage:'en'})}`)]);
    const n=nm.value;return{tz:tz.value?.timezone||null,name:n?[n.city||n.locality,n.countryName].filter(Boolean).join(', ')||null:null}});
  res.json(out)}));

let prayerSlot=Promise.resolve();
const prayerGet=url=>{const turn=prayerSlot;prayerSlot=turn.then(()=>new Promise(r=>setTimeout(r,120)));return turn.then(()=>getJson(url))};
const prayerTimes=timings=>({Fajr:String(timings.Fajr).slice(0,5),Maghrib:String(timings.Maghrib).slice(0,5)});
const prayerMap=data=>{
  if(!Array.isArray(data))throw new AppError(502,'The data provider returned an error');
  const map={};for(const x of data){const[dd,mm,yy]=x.date.gregorian.date.split('-');map[`${yy}-${mm}-${dd}`]=prayerTimes(x.timings)}return map};
const dailyPrayerMap=async(la,lo,year,month,method)=>{
  console.warn('AlAdhan monthly calendar failed; falling back to daily timings',year,month);
  const map={},days=new Date(Date.UTC(year,month,0)).getUTCDate();
  for(let first=1;first<=days;first+=3){
    const batch=Array.from({length:Math.min(3,days-first+1)},(_,i)=>first+i);
    const results=await Promise.all(batch.map(async day=>{
      const d=await prayerGet(`https://api.aladhan.com/v1/timings/${day}-${month}-${year}?${new URLSearchParams({latitude:la,longitude:lo,method})}`);
      if(!d.data?.timings)throw new AppError(502,'The data provider returned an error');
      const date=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      return[date,prayerTimes(d.data.timings)]}));
    for(const[date,timings]of results)map[date]=timings;
  }
  return map};

api.get('/prayer',wrap(async(req,res)=>{
  const{lat,lon,year,month,method}=parse(S.prayer,req.query),la=r2(lat),lo=r2(lon);
  const map=await cached(`pr:${la}:${lo}:${year}:${month}:${method}`,24*HOUR,async()=>{
    try{
      const d=await getJson(`https://api.aladhan.com/v1/calendar/${year}/${month}?${new URLSearchParams({latitude:la,longitude:lo,method})}`);
      return prayerMap(d.data);
    }catch(e){
      if(e.upstreamStatus!==500)throw e;
      return dailyPrayerMap(la,lo,year,month,method);
    }});
  res.json(map)}));

/* ---- news: key stays on the server; output is normalised and sanitised ---- */
const norm=(a,i,page)=>{const url=safeUrl(a.url||a.link||a.original_url||a.source_url),title=String(a.title||'').trim();if(!url||!title)return null;
  const pub=typeof a.publisher==='object'?a.publisher?.name:a.publisher||a.source?.name||a.source,at=a.published_at||a.publishedAt||a.date||a.published;
  return{id:String(a.uuid||a.id||url||`${page}-${i}`),title:title.slice(0,300),url,img:safeUrl(a.image||a.image_url||a.urlToImage||a.thumbnail,true),
    src:pub?String(pub).slice(0,60):null,at:at&&!isNaN(new Date(at))?new Date(at).toISOString():null}};
async function hackerNews(){
  const ids=(await getJson('https://hacker-news.firebaseio.com/v0/topstories.json')).slice(0,12);
  const items=await Promise.all(ids.map(id=>getJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)));
  return items.filter(x=>x?.title).map(a=>({id:String(a.id),title:a.title,url:safeUrl(a.url)||`https://news.ycombinator.com/item?id=${a.id}`,img:null,src:'Hacker News',at:new Date(a.time*1000).toISOString()}))}
/* freenewsapi.io: /news lists headlines without links; /details?uuid= supplies original_url.
   Calls are spaced out to respect the provider's rate limit. */
let slot=Promise.resolve();
const newsGet=url=>{const turn=slot;slot=turn.then(()=>new Promise(r=>setTimeout(r,550)));
  return turn.then(()=>getJson(url,{headers:{'x-api-key':cfg.newsKey}}))};
async function primaryNews(country,category,page){
  const q=new URLSearchParams({language:'en',country,order_by:'recent',offset:(page-1)*9});
  if(category!=='general')q.set('topic',category);
  const list=(await newsGet(`${cfg.newsUrl}?${q}`)).data;
  if(!Array.isArray(list))throw new AppError(502,'Unexpected news response');
  const detailUrl=cfg.newsUrl.replace(/\/news\/?$/,'/details');
  const full=await Promise.all(list.slice(0,9).map(a=>!/^[0-9a-f-]{36}$/i.test(a?.uuid)?null:
    cached('art:'+a.uuid,24*HOUR,async()=>(await newsGet(`${detailUrl}?${new URLSearchParams({uuid:a.uuid})}`)).data)
      .then(d=>({...a,...d})).catch(()=>null)));
  return{articles:full.filter(Boolean).map((a,i)=>norm(a,i,page)).filter(Boolean),hasMore:list.length>=9,source:'primary'}}

api.get('/news',wrap(async(req,res)=>{
  const{category,country,page}=parse(S.news,req.query);
  const out=await cached(`news:${country}:${category}:${page}`,15*MIN,async()=>{
    if(cfg.newsKey){try{const r=await primaryNews(country,category,page);if(r.articles.length)return r}
      catch(e){console.warn('Primary news source failed:',e.message)}}
    return{articles:page===1?await hackerNews():[],hasMore:false,source:'fallback'}});
  res.json(out)}));
export default api;
