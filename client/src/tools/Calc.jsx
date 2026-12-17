import {useState,useEffect,useRef,useMemo} from 'react';
import {useFetch,Err,Load} from '../common.jsx';
function evalExpr(s,deg){
  let x=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'(PI)').replace(/\^/g,'**').replace(/√/g,'sqrt').replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
  const names=['asin','acos','atan','sin','cos','tan','log','ln','sqrt','abs','exp','fact','PI','E'];
  if(!/^[0-9+\-*/().,\s]*$/.test(x.replace(new RegExp(names.join('|'),'g'),'')))throw 0;
  const r=deg?Math.PI/180:1;
  const F={sin:a=>Math.sin(a*r),cos:a=>Math.cos(a*r),tan:a=>Math.tan(a*r),asin:a=>Math.asin(a)/r,acos:a=>Math.acos(a)/r,atan:a=>Math.atan(a)/r,
    log:Math.log10,ln:Math.log,sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,PI:Math.PI,E:Math.E,
    fact:n=>{if(n<0||n>170||n%1)return NaN;let p=1;for(let i=2;i<=n;i++)p*=i;return p}};
  const v=Function(...Object.keys(F),'"use strict";return ('+x+')')(...Object.values(F));
  if(typeof v!=='number'||!isFinite(v))throw 0;return +v.toPrecision(12)}
function Calc({sci}){
  const[ex,setEx]=useState(''),[deg,setDeg]=useState(true);
  let res='';try{if(ex.trim())res=String(evalExpr(ex,deg))}catch{res=ex.trim()?'…':''}
  const add=t=>setEx(ex+t);
  const rows=[...(sci?[['sin(','cos(','tan(','π','^'],['asin(','acos(','atan(','e','fact('],['log(','ln(','√(','abs(','exp(']]:[]),
    ['AC','(',')','÷'],['7','8','9','×'],['4','5','6','-'],['1','2','3','+'],['0','.','⌫','=']];
  const press=k=>{if(k==='AC')setEx('');else if(k==='⌫')setEx(ex.slice(0,-1));else if(k==='=')res&&res!=='…'&&setEx(res);else add(k==='e'?'E':k)};
  const cls=k=>'key '+(k==='='?'eq':/[÷×\-+AC⌫]/.test(k)&&k!=='-'||k==='-'?'op':'');
  return <div className="panel mx-auto" style={{'--c':sci?'#7c3aed':'#14b8a6',maxWidth:sci?640:420}}>
    <div className="disp"><input aria-label="Expression" value={ex} placeholder="0" onChange={e=>setEx(e.target.value)} onKeyDown={e=>e.key==='Enter'&&press('=')}/><div className="res">{res||'0'}</div></div>
    {sci&&<div className="mb-3 d-flex gap-2"><button className="btn-soft py-1" onClick={()=>setDeg(!deg)}>{deg?'Degrees':'Radians'}</button></div>}
    <div className={'keys '+(sci?'sci':'')}>
      {sci&&rows.slice(0,3).map(r=>r.map(k=><button key={k} className="key op" style={{gridColumn:'auto'}} onClick={()=>press(k)}>{k.replace('(','')}</button>))}
    </div>
    <div className="keys mt-2">{rows.slice(sci?3:0).map(r=>r.map(k=><button key={k} className={cls(k)} onClick={()=>press(k)}>{k}</button>))}</div>
  </div>}
export default Calc;
