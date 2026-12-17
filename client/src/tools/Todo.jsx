import {useState,useEffect} from 'react';
export default function Todo(){
  const[items,setItems]=useState(()=>{try{return JSON.parse(localStorage.getItem('tv_todos'))||[]}catch{return[]}}),[txt,setTxt]=useState(''),[f,setF]=useState('all');
  useEffect(()=>{try{localStorage.setItem('tv_todos',JSON.stringify(items))}catch{}},[items]);
  const add=e=>{e.preventDefault();if(!txt.trim())return;setItems([{id:Date.now(),t:txt.trim(),d:false},...items]);setTxt('')};
  const shown=items.filter(i=>f==='all'||(f==='done')===i.d),done=items.filter(i=>i.d).length;
  return <div className="panel mx-auto" style={{'--c':'#8b5cf6',maxWidth:720}}>
    <form className="d-flex gap-2 mb-3" onSubmit={add}><input className="form-control" placeholder="What needs doing?" aria-label="New task" value={txt} onChange={e=>setTxt(e.target.value)}/><button className="btn-c">Add task</button></form>
    <div className="progress mb-3" style={{height:8}}><div className="progress-bar" style={{width:items.length?done/items.length*100+'%':0,background:'var(--c)'}}/></div>
    <div className="d-flex flex-wrap gap-2 justify-content-between mb-2"><div className="d-flex gap-2">{[['all','All'],['active','Active'],['done','Done']].map(([k,l])=><button key={k} className={f===k?'btn-c py-1':'btn-soft py-1'} onClick={()=>setF(k)}>{l}</button>)}</div>
      <span className="text-muted align-self-center">{done} of {items.length} done</span></div>
    {shown.map(i=><div className="lap align-items-center gap-3" key={i.id}><label className="d-flex gap-3 align-items-center flex-grow-1 m-0" style={{cursor:'pointer'}}>
      <input type="checkbox" className="form-check-input m-0" checked={i.d} onChange={()=>setItems(items.map(x=>x.id===i.id?{...x,d:!x.d}:x))}/><span style={{textDecoration:i.d?'line-through':'none',opacity:i.d?.5:1}}>{i.t}</span></label>
      <button className="btn-soft py-1 px-2" aria-label={'Delete '+i.t} onClick={()=>setItems(items.filter(x=>x.id!==i.id))}>✕</button></div>)}
    {!shown.length&&<p className="text-muted text-center my-4">{items.length?'Nothing here. Switch the filter.':'No tasks yet. Add your first one above.'}</p>}
    {done>0&&<button className="btn-soft mt-3" onClick={()=>setItems(items.filter(i=>!i.d))}>Clear completed</button>}
  </div>}
