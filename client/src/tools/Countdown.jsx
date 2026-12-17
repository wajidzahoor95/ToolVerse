import {useState,useEffect,useRef} from 'react';
import {ramadan} from '../common.jsx';
const p2=n=>String(Math.max(0,n)).padStart(2,'0');
function beep(){try{const a=new AudioContext();[0,.3,.6].forEach(t=>{const o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start(a.currentTime+t);o.stop(a.currentTime+t+.18)})}catch{}}
function Timer(){
  const[hms,setHms]=useState([0,5,0]),[end,setEnd]=useState(null),[left,setLeft]=useState(null),done=useRef(false);
  useEffect(()=>{if(!end)return;done.current=false;const i=setInterval(()=>{const l=end-Date.now();setLeft(l);if(l<=0&&!done.current){done.current=true;beep();setEnd(null)}},100);return()=>clearInterval(i)},[end]);
  const total=(hms[0]*3600+hms[1]*60+hms[2])*1000,show=end?left??total:left!==null&&left>0?left:total,s=Math.ceil(show/1000);
  const set=(i,v)=>{const n=[...hms];n[i]=Math.max(0,+v||0);setHms(n);setLeft(null)};
  return <>
    <div className="big my-3">{p2(Math.floor(s/3600))}:{p2(Math.floor(s/60)%60)}:{p2(s%60)}</div>
    <div className="d-flex gap-2 justify-content-center mb-3">{['Hours','Minutes','Seconds'].map((l,i)=><div key={l} style={{width:90}}><input type="number" min="0" aria-label={l} className="form-control text-center" disabled={!!end} value={hms[i]} onChange={e=>set(i,e.target.value)}/><div className="text-center text-muted small">{l}</div></div>)}</div>
    <div className="d-flex gap-2 justify-content-center flex-wrap mb-3">{[1,5,10,25,60].map(m=><button key={m} className="btn-soft py-1" disabled={!!end} onClick={()=>{setHms([Math.floor(m/60),m%60,0]);setLeft(null)}}>{m} min</button>)}</div>
    <div className="d-flex gap-2 justify-content-center">
      {end?<button className="btn-c" onClick={()=>{setLeft(end-Date.now());setEnd(null)}}>Pause</button>:<button className="btn-c" disabled={!show} onClick={()=>setEnd(Date.now()+show)}>{left>0?'Resume':'Start'}</button>}
      <button className="btn-soft" onClick={()=>{setEnd(null);setLeft(null)}}>Reset</button></div></>}
function Event(){
  const[name,setName]=useState('New Year 2028'),[at,setAt]=useState('2028-01-01T00:00'),[now,setNow]=useState(Date.now());
  useEffect(()=>{const i=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(i)},[]);
  const diff=new Date(at)-now,s=Math.floor(Math.abs(diff)/1000);
  const pre=(n,y)=>{const r=ramadan(y,1);setName('Ramadan '+y);setAt(r.start.toISOString().slice(0,10)+'T00:00')};
  const cells=[['Days',Math.floor(s/86400)],['Hours',Math.floor(s/3600)%24],['Minutes',Math.floor(s/60)%60],['Seconds',s%60]];
  return <>
    <div className="row g-2 mb-3"><div className="col-md-6"><input className="form-control" aria-label="Event name" value={name} onChange={e=>setName(e.target.value)}/></div><div className="col-md-6"><input type="datetime-local" className="form-control" aria-label="Event date" value={at} onChange={e=>setAt(e.target.value)}/></div></div>
    <div className="d-flex gap-2 flex-wrap mb-4"><button className="btn-soft py-1" onClick={()=>pre('r',2027)}>Ramadan 2027</button><button className="btn-soft py-1" onClick={()=>pre('r',2028)}>Ramadan 2028</button><button className="btn-soft py-1" onClick={()=>{setName('New Year 2028');setAt('2028-01-01T00:00')}}>New Year 2028</button></div>
    <h2 className="h5 text-center">{isNaN(diff)?'Pick a date':diff>0?`Until ${name}`:`${name} was`}</h2>
    <div className="row g-2 text-center">{cells.map(([l,v])=><div className="col-3" key={l}><div className="p-2 p-md-3 rounded-4" style={{background:'var(--bg)'}}><div className="big" style={{fontSize:'clamp(1.6rem,7vw,3.4rem)'}}>{p2(v)}</div><div className="text-muted small">{l}</div></div></div>)}</div>
    {diff<=0&&<p className="text-center text-muted mt-2">This moment has already passed.</p>}</>}
export default function Countdown(){
  const[tab,setTab]=useState('t');
  return <div className="panel" style={{'--c':'#e11d48'}}>
    <div className="d-flex gap-2 justify-content-center mb-3"><button className={tab==='t'?'btn-c':'btn-soft'} onClick={()=>setTab('t')}>Timer</button><button className={tab==='e'?'btn-c':'btn-soft'} onClick={()=>setTab('e')}>Event countdown</button></div>
    {tab==='t'?<Timer/>:<Event/>}</div>}
