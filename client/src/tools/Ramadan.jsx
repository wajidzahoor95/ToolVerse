import {useState,useEffect,useMemo} from 'react';
import {ramadan,addDays,iso,t12,useLoc,LocationPicker,Load,Err} from '../common.jsx';import {api} from '../api.js';
const G=(d,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...o}).format(d);
const mins=s=>{const[h,m]=s.slice(0,5).split(':').map(Number);return h*60+m};
export default function Ramadan(){
  const[loc,setLoc]=useLoc(),[year,setYear]=useState(2027),[off,setOff]=useState(1),[T,setT]=useState({loading:true});
  const info=useMemo(()=>ramadan(year,off),[year,off]);
  useEffect(()=>{let ok=true;setT({loading:true});
    const ms=[...new Set(Array.from({length:info.days},(_,i)=>{const d=addDays(info.start,i);return d.getUTCFullYear()+'/'+(d.getUTCMonth()+1)}))];
    Promise.all(ms.map(m=>{const[y,mo]=m.split('/');return fetch(api(`/api/prayer?lat=${loc.lat}&lon=${loc.lon}&year=${y}&month=${mo}&method=${loc.tz==='Asia/Karachi'?1:3}`)).then(r=>{if(!r.ok)throw 0;return r.json()})}))
      .then(rs=>{const map=Object.assign({},...rs);ok&&setT({map})}).catch(()=>ok&&setT({error:true}));
    return()=>{ok=false}},[info,loc]);
  const tk=new Date().toLocaleDateString('en-CA',{timeZone:loc.tz});
  const rows=Array.from({length:info.days},(_,i)=>addDays(info.start,i));
  return <div className="panel" style={{'--c':'#059669'}}>
    <LocationPicker loc={loc} setLoc={setLoc}/>
    <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
      {[2027,2028].map(y=><button key={y} className={y===year?'btn-c':'btn-soft'} onClick={()=>setYear(y)}>Ramadan {y}</button>)}
      <select className="form-select" style={{width:'auto'}} aria-label="Other year" value={year} onChange={e=>setYear(+e.target.value)}>{Array.from({length:16},(_,i)=>2025+i).map(y=><option key={y}>{y}</option>)}</select>
      <select className="form-select" style={{width:'auto'}} aria-label="Moon sighting" value={off} onChange={e=>setOff(+e.target.value)}><option value={1}>Pakistan moon sighting (+1 day)</option><option value={0}>Saudi / Umm al-Qura</option></select></div>
    <div className="row g-3 mb-4">{[['First roza',G(info.start,{weekday:'long',day:'numeric',month:'long',year:'numeric'})],['Last roza',G(addDays(info.start,info.days-1),{weekday:'long',day:'numeric',month:'long'})],['Eid-ul-Fitr (expected)',G(info.eid,{weekday:'long',day:'numeric',month:'long',year:'numeric'})],['Total rozas',info.days+' days']]
      .map(([a,b])=><div className="col-6 col-lg-3" key={a}><div className="p-3 rounded-4 h-100" style={{background:'var(--bg)'}}><div className="text-muted small">{a}</div><b>{b}</b></div></div>)}</div>
    {T.loading?<Load/>:T.error?<Err/>:<div className="table-responsive"><table className="table align-middle mb-0">
      <thead><tr><th>Roza</th><th>Day</th><th>Date</th><th>Sehri ends</th><th>Iftar</th><th>Fast length</th></tr></thead>
      <tbody>{rows.map((d,i)=>{const t=T.map[iso(d)];const L=t?mins(t.Maghrib)-mins(t.Fajr):0;
        return <tr key={i} className={iso(d)===tk?'today':''}><td><b>{i+1}</b></td><td>{G(d,{weekday:'long'})}</td><td>{G(d,{day:'numeric',month:'short',year:'numeric'})}</td>
          <td>{t?t12(t.Fajr):'–'}</td><td>{t?t12(t.Maghrib):'–'}</td><td>{t?`${Math.floor(L/60)}h ${L%60}m`:'–'}</td></tr>})}</tbody></table></div>}
    <div className="text-muted small mt-3">Times for {loc.name}. Dates are estimates; please confirm with your local moon sighting committee.</div>
  </div>}
