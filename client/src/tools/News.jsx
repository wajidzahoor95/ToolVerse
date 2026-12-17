import {useState,useEffect} from 'react';
import {Load} from '../common.jsx';import {api} from '../api.js';
const CATS=['general','business','entertainment','health','science','sports','technology'],COUNTRIES={pk:'Pakistan',us:'USA',gb:'UK',in:'India',ae:'UAE',au:'Australia',ca:'Canada'};
export default function News(){
  const[cat,setCat]=useState('general'),[co,setCo]=useState('pk'),[page,setPage]=useState(1),[arts,setArts]=useState([]),[more,setMore]=useState(false),[st,setSt]=useState('load'),[src,setSrc]=useState('');
  useEffect(()=>{setPage(1);setArts([])},[cat,co]);
  useEffect(()=>{let ok=true;setSt('load');
    fetch(api(`/api/news?category=${cat}&country=${co}&page=${page}`)).then(r=>{if(!r.ok)throw 0;return r.json()})
      .then(d=>{if(!ok)return;setArts(a=>page===1?d.articles:[...a,...d.articles]);setMore(d.hasMore);setSrc(d.source);setSt('ok')}).catch(()=>ok&&setSt('err'));
    return()=>{ok=false}},[cat,co,page]);
  return <div className="panel" style={{'--c':'#ef4444'}}>
    <div className="d-flex flex-wrap gap-2 mb-3">{CATS.map(c=><button key={c} className={c===cat?'btn-c py-1':'btn-soft py-1'} onClick={()=>setCat(c)} style={{textTransform:'capitalize'}}>{c}</button>)}
      <select className="form-select ms-auto" style={{width:'auto'}} aria-label="Country" value={co} onChange={e=>setCo(e.target.value)}>{Object.entries(COUNTRIES).map(([a,b])=><option key={a} value={a}>{b}</option>)}</select></div>
    {src==='fallback'&&st==='ok'&&<div className="alert alert-warning rounded-4">Headlines for this selection are unavailable right now. Showing top stories instead.</div>}
    {st==='err'&&<div className="alert alert-warning rounded-4">Couldn't load the news. Please try again shortly.</div>}
    <div className="row g-3">{arts.map(a=><div className="col-12 col-md-6 col-lg-4" key={a.id}><a className="news d-flex flex-column" href={a.url} target="_blank" rel="noopener noreferrer">
      {a.img&&<img src={a.img} alt="" loading="lazy" referrerPolicy="no-referrer" className="rounded-3 mb-2" style={{aspectRatio:'16/9',objectFit:'cover'}} onError={e=>e.target.remove()}/>}
      {a.src&&<span className="badge text-bg-danger align-self-start mb-2">{a.src}</span>}<b>{a.title}</b>
      {a.at&&<span className="text-muted small mt-auto pt-2">{new Date(a.at).toLocaleString()}</span>}</a></div>)}</div>
    {st==='load'&&<Load/>}
    {st==='ok'&&more&&<div className="text-center mt-3"><button className="btn-c" onClick={()=>setPage(page+1)}>Load more</button></div>}
  </div>}
