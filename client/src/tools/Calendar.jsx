import {useState} from 'react';
import {hj,hMonthName,addDays,utc,iso,useLoc,LocationPicker} from '../common.jsx';
const G=(d,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...o}).format(d);
export default function Calendar(){
  const[loc,setLoc]=useLoc(),[mode,setMode]=useState('g'),[mon,setMon]=useState(true);
  const today=new Date(),tk=today.toLocaleDateString('en-CA',{timeZone:loc.tz});
  const[ref,setRef]=useState(()=>{const[y,m,d]=tk.split('-').map(Number);return utc(y,m-1,d)});
  const key=d=>mode==='g'?G(d,{month:'numeric',year:'numeric'}):hj(d).m+'-'+hj(d).y;
  let start=mode==='g'?utc(ref.getUTCFullYear(),ref.getUTCMonth(),1):ref;
  if(mode==='i')while(hj(start).d>1)start=addDays(start,-1);
  const days=[];for(let d=start;key(d)===key(start)&&days.length<31;d=addDays(d,1))days.push(d);
  const lead=(start.getUTCDay()+(mon?6:0))%7,names=mon?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const go=n=>setRef(mode==='g'?utc(start.getUTCFullYear(),start.getUTCMonth()+n,1):n>0?addDays(start,30):addDays(start,-1));
  const title=mode==='g'?G(start,{month:'long',year:'numeric'}):hMonthName(start);
  const sub=mode==='g'?[...new Set([hMonthName(days[0]),hMonthName(days[days.length-1])])].join(' – '):[...new Set([G(days[0],{month:'long',year:'numeric'}),G(days[days.length-1],{month:'long',year:'numeric'})])].join(' – ');
  return <div className="panel" style={{'--c':'#0d9488'}}>
    <LocationPicker loc={loc} setLoc={setLoc}/>
    <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
      <div className="d-flex gap-2"><button className="btn-soft" aria-label="Previous month" onClick={()=>go(-1)}>‹</button><button className="btn-soft" onClick={()=>{const[y,m,d]=tk.split('-').map(Number);setRef(utc(y,m-1,d))}}>Today</button><button className="btn-soft" aria-label="Next month" onClick={()=>go(1)}>›</button></div>
      <div className="text-center"><h2 className="h4 m-0">{title}</h2><div className="text-muted small">{sub}</div></div>
      <div className="d-flex gap-2 flex-wrap"><button className={mode==='g'?'btn-c':'btn-soft'} onClick={()=>setMode('g')}>Gregorian</button><button className={mode==='i'?'btn-c':'btn-soft'} onClick={()=>setMode('i')}>Islamic</button>
        <input type="date" className="form-control" style={{width:'auto'}} aria-label="Jump to date" onChange={e=>{if(e.target.value){const[y,m,d]=e.target.value.split('-').map(Number);setRef(utc(y,m-1,d))}}}/></div></div>
    <div className="cal">{names.map(n=><div className="h" key={n}>{n}</div>)}
      {Array.from({length:lead},(_,i)=><div className="cell empty" key={'e'+i}/>)}
      {days.map(d=>{const h=hj(d),big=mode==='g'?d.getUTCDate():h.d,small=mode==='g'?h.d:d.getUTCDate();
        return <div key={iso(d)} className={'cell'+(iso(d)===tk?' today':'')+(d.getUTCDay()===5?' fri':'')} title={`${G(d,{dateStyle:'full'})} · ${h.d} ${hMonthName(d)}`}>
          <b>{big}</b><small>{small}{mode==='g'&&h.d===1?' '+hMonthName(d).split(' ')[0]:''}</small></div>})}</div>
    <div className="text-muted small mt-3">Islamic dates follow Umm al-Qura and may differ by a day from local moon sighting.</div>
  </div>}
