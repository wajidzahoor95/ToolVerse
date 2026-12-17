import {useState,useEffect,useRef,useMemo} from 'react';
import {useFetch,Err,Load} from '../common.jsx';
const UNITS={Length:{m:1,km:1000,cm:.01,mile:1609.344,ft:.3048,inch:.0254},Weight:{kg:1,g:.001,lb:.45359237,oz:.0283495},Temperature:{'°C':0,'°F':0,K:0},Speed:{'m/s':1,'km/h':.277778,mph:.44704}};
function Units(){
  const[cat,setCat]=useState('Length'),[v,setV]=useState(1),[a,setA]=useState('km'),[b,setB]=useState('mile');
  const keys=Object.keys(UNITS[cat]);
  const pick=c=>{setCat(c);const k=Object.keys(UNITS[c]);setA(k[0]);setB(k[1])};
  const conv=()=>{if(cat!=='Temperature')return v*UNITS[cat][a]/UNITS[cat][b];
    const c=a==='°C'?v:a==='°F'?(v-32)*5/9:v-273.15;return b==='°C'?c:b==='°F'?c*9/5+32:c+273.15};
  const Sel=({x,s})=><select className="form-select" value={x} onChange={e=>s(e.target.value)}>{keys.map(k=><option key={k}>{k}</option>)}</select>;
  return <div className="panel" style={{'--c':'#22c55e'}}>
    <div className="d-flex gap-2 flex-wrap mb-4">{Object.keys(UNITS).map(c=><button key={c} className={c===cat?'btn-c':'btn-soft'} onClick={()=>pick(c)}>{c}</button>)}</div>
    <div className="row g-3"><div className="col-12 col-md-4"><input type="number" className="form-control" value={v} onChange={e=>setV(+e.target.value)}/></div>
      <div className="col-6 col-md-4"><Sel x={a} s={setA}/></div><div className="col-6 col-md-4"><Sel x={b} s={setB}/></div></div>
    <div className="big my-4" style={{color:'#22c55e'}}>{(+conv().toPrecision(8)).toLocaleString(undefined,{maximumFractionDigits:6})} <small style={{fontSize:'.4em'}}>{b}</small></div>
  </div>}
export default Units;
