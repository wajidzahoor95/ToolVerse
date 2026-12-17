import {useState,useEffect,useRef,useMemo} from 'react';
import {useFetch,Err,Load} from '../common.jsx';
function Stopwatch(){
  const[ms,setMs]=useState(0),[run,setRun]=useState(false),[laps,setLaps]=useState([]);
  const base=useRef(0);
  useEffect(()=>{if(!run)return;base.current=performance.now()-ms;let id;
    const tick=()=>{setMs(performance.now()-base.current);id=requestAnimationFrame(tick)};id=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(id)},[run]);
  const f=t=>{const m=Math.floor(t/60000),s=Math.floor(t/1000)%60,c=Math.floor(t/10)%100;return[m,s,c].map(n=>String(n).padStart(2,'0')).join(':')};
  return <div className="panel" style={{'--c':'#ff6b57'}}>
    <div className="big my-4">{f(ms)}</div>
    <div className="d-flex flex-wrap gap-2 justify-content-center mb-3">
      <button className="btn-c" onClick={()=>setRun(!run)}>{run?'Pause':ms?'Resume':'Start'}</button>
      <button className="btn-soft" disabled={!run} onClick={()=>setLaps([ms,...laps])}>Lap</button>
      <button className="btn-soft" onClick={()=>{setRun(false);setMs(0);setLaps([])}}>Reset</button>
    </div>
    {laps.map((l,i)=><div className="lap" key={i}><span className="text-muted">Lap {laps.length-i}</span><b>{f(l)}</b></div>)}
  </div>}
export default Stopwatch;
