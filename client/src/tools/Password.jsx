import {useState,useEffect} from 'react';
const SETS={lower:'abcdefghijkmnopqrstuvwxyz',upper:'ABCDEFGHJKLMNPQRSTUVWXYZ',num:'23456789',sym:'!@#$%^&*()-_=+[]{}?'};
export default function Password(){
  const[len,setLen]=useState(16),[o,setO]=useState({lower:true,upper:true,num:true,sym:true}),[pw,setPw]=useState(''),[ok,setOk]=useState(false);
  const pool=Object.keys(SETS).filter(k=>o[k]).map(k=>SETS[k]).join('');
  const gen=()=>{if(!pool)return setPw('');const a=new Uint32Array(len);crypto.getRandomValues(a);setPw([...a].map(n=>pool[n%pool.length]).join(''));setOk(false)};
  useEffect(gen,[len,o]);
  const bits=pool?Math.round(len*Math.log2(pool.length)):0,lvl=bits<50?['Weak','#ef4444',25]:bits<75?['Fair','#f59e0b',50]:bits<100?['Strong','#22c55e',75]:['Excellent','#059669',100];
  return <div className="panel mx-auto" style={{'--c':'#d946ef',maxWidth:720}}>
    <div className="disp text-break" style={{textAlign:'center',fontFamily:'monospace',fontSize:'clamp(1.1rem,4vw,1.7rem)',fontWeight:700}} aria-live="polite">{pw||'Select at least one option'}</div>
    <div className="progress mb-1" style={{height:8}}><div className="progress-bar" style={{width:lvl[2]+'%',background:lvl[1]}}/></div><div className="text-muted small mb-3">{pool?`${lvl[0]} · ${bits} bits of entropy`:''}</div>
    <label className="form-label">Length: <b>{len}</b></label><input type="range" className="form-range mb-3" min="8" max="64" value={len} onChange={e=>setLen(+e.target.value)}/>
    <div className="row g-2 mb-4">{[['lower','Lowercase a-z'],['upper','Uppercase A-Z'],['num','Numbers 2-9'],['sym','Symbols !@#']].map(([k,l])=><div className="col-6" key={k}><label className="d-flex gap-2 align-items-center"><input type="checkbox" className="form-check-input m-0" checked={o[k]} onChange={e=>setO({...o,[k]:e.target.checked})}/>{l}</label></div>)}</div>
    <div className="d-flex gap-2"><button className="btn-c" onClick={gen}>Generate new</button><button className="btn-soft" disabled={!pw} onClick={()=>{navigator.clipboard?.writeText(pw);setOk(true)}}>{ok?'Copied':'Copy'}</button></div></div>}
