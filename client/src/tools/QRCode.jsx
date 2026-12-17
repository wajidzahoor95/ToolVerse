import {useState,useEffect,useRef} from 'react';
import qrcode from 'qrcode-generator';
export default function QR(){
  const[kind,setKind]=useState('url'),[v,setV]=useState('https://'),[ssid,setSsid]=useState(''),[pw,setPw]=useState(''),[size,setSize]=useState(280),[fg,setFg]=useState('#171a3a'),[bg,setBg]=useState('#ffffff');
  const cv=useRef(),data=kind==='wifi'?`WIFI:T:WPA;S:${ssid};P:${pw};;`:v;
  useEffect(()=>{const c=cv.current,x=c.getContext('2d');if(!data.trim()||data==='https://'){c.width=c.height=size;x.fillStyle='#e5e7f5';x.fillRect(0,0,size,size);return}
    const q=qrcode(0,'M');q.addData(data);q.make();const n=q.getModuleCount(),m=4,cs=Math.floor(size/(n+m*2));c.width=c.height=cs*(n+m*2);
    x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*cs,(r+m)*cs,cs,cs)},[data,size,fg,bg]);
  const dl=()=>{const a=document.createElement('a');a.href=cv.current.toDataURL('image/png');a.download='toolverse-qr.png';a.click()};
  return <div className="panel" style={{'--c':'#2563eb'}}><div className="row g-4">
    <div className="col-md-6"><div className="d-flex gap-2 mb-3">{[['url','Link or text'],['wifi','Wi-Fi']].map(([k,l])=><button key={k} className={kind===k?'btn-c':'btn-soft'} onClick={()=>setKind(k)}>{l}</button>)}</div>
      {kind==='url'?<textarea className="form-control mb-3" rows="3" aria-label="Text or link" value={v} onChange={e=>setV(e.target.value)}/>:<>
        <input className="form-control mb-2" placeholder="Network name" value={ssid} onChange={e=>setSsid(e.target.value)}/><input className="form-control mb-3" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)}/></>}
      <label className="form-label text-muted">Size: {size}px</label><input type="range" className="form-range mb-3" min="160" max="480" step="20" value={size} onChange={e=>setSize(+e.target.value)}/>
      <div className="d-flex gap-3 align-items-center mb-3"><label>Code <input type="color" className="form-control form-control-color" value={fg} onChange={e=>setFg(e.target.value)}/></label><label>Background <input type="color" className="form-control form-control-color" value={bg} onChange={e=>setBg(e.target.value)}/></label></div>
      <button className="btn-c" onClick={dl}>Download PNG</button></div>
    <div className="col-md-6 text-center"><canvas ref={cv} style={{maxWidth:'100%',height:'auto',borderRadius:16}} aria-label="QR code"/></div></div></div>}
