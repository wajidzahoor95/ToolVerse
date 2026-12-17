import {useState,useEffect} from 'react';import {api} from './api.js';
export const useFetch=(url,deps)=>{const[s,set]=useState({loading:true});
  useEffect(()=>{let ok=true;set({loading:true});
    fetch(api(url)).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>ok&&set({data:d})).catch(()=>ok&&set({error:true}));
    return()=>{ok=false}},deps);return s};
export const Err=()=><div className="alert alert-warning rounded-4">Couldn't load live data. Check your internet connection and try again.</div>;
export const Load=()=><div className="d-grid gap-3"><div className="skel"/><div className="skel"/></div>;

/* ---- dates: Gregorian + Islamic (Umm al-Qura) ---- */
const HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:'UTC',day:'numeric',month:'numeric',year:'numeric'});
export const hj=d=>{const o={};HF.formatToParts(d).forEach(p=>o[p.type]=p.value);return{d:+o.day,m:+o.month,y:+(o.year||o.relatedYear)}};
export const hMonthName=d=>new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:'UTC',month:'long',year:'numeric'}).format(d);
export const addDays=(d,n)=>new Date(d.getTime()+n*864e5);
export const utc=(y,m,d)=>new Date(Date.UTC(y,m,d,12));
export const iso=d=>d.toISOString().slice(0,10);
/* Ramadan for a Gregorian year. off=1 approximates Pakistan moon sighting (usually a day after Saudi). */
export const ramadan=(y,off=0)=>{let d=utc(y,0,1);
  for(let i=0;i<366;i++,d=addDays(d,1)){if(hj(d).m===9&&hj(d).d===1){let n=0,x=d;while(hj(x).m===9){n++;x=addDays(x,1)}
    const start=addDays(d,off);return{start,days:n,eid:addDays(start,n)}}}};
export const t12=s=>{const[h,m]=s.slice(0,5).split(':').map(Number);return `${(h%12)||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};

/* ---- shared location (Pakistan cities, GPS, any city worldwide) ---- */
export const CITIES=[['Swat (Mingora)',34.7717,72.36],['Peshawar',34.0151,71.5249],['Islamabad',33.6844,73.0479],['Lahore',31.5497,74.3436],['Karachi',24.8607,67.0011],
 ['Rawalpindi',33.5651,73.0169],['Faisalabad',31.4504,73.135],['Multan',30.1575,71.5249],['Quetta',30.1798,66.975],['Hyderabad',25.396,68.3578],['Gujranwala',32.1877,74.1945],
 ['Sialkot',32.4945,74.5229],['Abbottabad',34.1688,73.2215],['Gilgit',35.9208,74.3089],['Muzaffarabad',34.37,73.4711],['Bahawalpur',29.3956,71.6836]]
 .map(([name,lat,lon])=>({name,lat,lon,tz:'Asia/Karachi'}));
export const useLoc=()=>{
  const[loc,set]=useState(()=>{try{const l=JSON.parse(localStorage.getItem('tv_loc'));new Intl.DateTimeFormat('en',{timeZone:l.tz});return l}catch{return CITIES[3]}});
  return[loc,l=>{set(l);try{localStorage.setItem('tv_loc',JSON.stringify(l))}catch{}}]};
export function LocationPicker({loc,setLoc}){
  const[q,setQ]=useState(''),[msg,setMsg]=useState(''),[now,setNow]=useState(new Date());
  useEffect(()=>{const i=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(i)},[]);
  const f=o=>now.toLocaleString('en-US',{timeZone:loc.tz,...o});
  const search=async e=>{e.preventDefault();if(!q.trim())return;setMsg('');
    try{const r=await(await fetch(api('/api/geocode?q='+encodeURIComponent(q.trim())))).json();
      if(!r.name)return setMsg('City not found. Try another spelling.');
      setLoc({name:r.name,lat:r.lat,lon:r.lon,tz:r.tz});setQ('')}catch{setMsg('Search failed. Check your connection.')}};
  const gps=()=>{setMsg('');navigator.geolocation?navigator.geolocation.getCurrentPosition(async p=>{
    const{latitude:lat,longitude:lon}=p.coords;let name='My location',tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
    try{const r=await(await fetch(api(`/api/reverse?lat=${lat}&lon=${lon}`))).json();name=r.name||name;tz=r.tz||tz}catch{}
    setLoc({name,lat,lon,tz})},()=>setMsg('Location permission was denied. Pick a city instead.')):setMsg('This browser has no location support.')};
  const sel=CITIES.find(c=>c.name===loc.name)?loc.name:'';
  return <div className="row g-3 mb-4">
    <div className="col-lg-5"><div className="clock h-100">
      <div className="opacity-75">{loc.name} · {loc.tz.replace('_',' ')}</div>
      <div className="t my-1">{f({hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true})}</div>
      <div className="opacity-75">{f({weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div></div>
    <div className="col-lg-7"><div className="d-grid gap-2">
      <div className="d-flex gap-2 flex-wrap"><select className="form-select flex-grow-1" style={{minWidth:180,width:'auto'}} aria-label="Pakistan city" value={sel} onChange={e=>setLoc(CITIES.find(c=>c.name===e.target.value))}>
        <option value="" disabled>Pakistan cities…</option>{CITIES.map(c=><option key={c.name}>{c.name}</option>)}</select>
        <button className="btn-soft" onClick={gps}>📍 Use my location</button></div>
      <form className="d-flex gap-2" onSubmit={search}><input className="form-control" placeholder="Any city in the world, e.g. Dubai" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn-c">Search</button></form>
      {msg&&<div className="text-danger small">{msg}</div>}</div></div></div>}
