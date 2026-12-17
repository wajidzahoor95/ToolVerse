import {useState,useEffect,useRef,useMemo} from 'react';
import {useFetch,Err,Load} from '../common.jsx';
function Currency(){
  const{data,error,loading}=useFetch('/api/currency',[]);
  const[amt,setAmt]=useState(100),[from,setFrom]=useState('USD'),[to,setTo]=useState('PKR');
  if(loading)return <Load/>;if(error)return <Err/>;
  const R=data.rates,codes=Object.keys(R),out=amt*R[to]/R[from];
  const Sel=({v,s})=><select className="form-select" value={v} onChange={e=>s(e.target.value)}>{codes.map(c=><option key={c}>{c}</option>)}</select>;
  return <div className="panel" style={{'--c':'#0ea5e9'}}>
    <div className="row g-3 align-items-end">
      <div className="col-12 col-md-4"><label className="form-label text-muted">Amount</label><input type="number" min="0" className="form-control" value={amt} onChange={e=>setAmt(+e.target.value)}/></div>
      <div className="col-5 col-md-3"><label className="form-label text-muted">From</label><Sel v={from} s={setFrom}/></div>
      <div className="col-2 col-md-2 text-center"><button className="btn-soft px-3" aria-label="Swap currencies" onClick={()=>{setFrom(to);setTo(from)}}>⇄</button></div>
      <div className="col-5 col-md-3"><label className="form-label text-muted">To</label><Sel v={to} s={setTo}/></div>
    </div>
    <div className="big my-4" style={{color:'#0ea5e9'}}>{out.toLocaleString(undefined,{maximumFractionDigits:2})} <small style={{fontSize:'.4em'}}>{to}</small></div>
    <p className="text-center text-muted mb-0">1 {from} = {(R[to]/R[from]).toFixed(4)} {to} · Updated {new Date(data.time_last_update_unix*1000).toLocaleString()}</p>
  </div>}
export default Currency;
