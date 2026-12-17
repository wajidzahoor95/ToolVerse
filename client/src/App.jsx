import {useState,useEffect} from 'react';
import {HashRouter,Routes,Route,Link,useNavigate,useParams,Navigate} from 'react-router-dom';
import Stopwatch from './tools/Stopwatch.jsx';import Calc from './tools/Calc.jsx';import Currency from './tools/Currency.jsx';import Weather from './tools/Weather.jsx';
import Units from './tools/Units.jsx';import News from './tools/News.jsx';import Calendar from './tools/Calendar.jsx';import Ramadan from './tools/Ramadan.jsx';
import Countdown from './tools/Countdown.jsx';import Todo from './tools/Todo.jsx';import QR from './tools/QRCode.jsx';import Password from './tools/Password.jsx';
const TOOLS=[
 {id:'calendar',g:'Time',name:'Calendar & Islamic calendar',icon:'📅',c:'#0d9488',d:'Gregorian and Hijri dates side by side.',C:Calendar},
 {id:'ramadan',g:'Time',name:'Ramadan timetable',icon:'🌙',c:'#059669',d:'2027, 2028 and more: Sehri and Iftar for any city.',C:Ramadan},
 {id:'stopwatch',g:'Time',name:'Stopwatch',icon:'⏱️',c:'#ff6b57',d:'Precise to the hundredth, with laps.',C:Stopwatch},
 {id:'countdown',g:'Time',name:'Countdown timer',icon:'⏳',c:'#e11d48',d:'Timer with alarm, plus event countdowns.',C:Countdown},
 {id:'calculator',g:'Math',name:'Calculator',icon:'🧮',c:'#14b8a6',d:'Quick everyday maths.',C:()=><Calc/>},
 {id:'scientific',g:'Math',name:'Scientific calculator',icon:'📐',c:'#7c3aed',d:'Trig, logs, powers, factorials.',C:()=><Calc sci/>},
 {id:'units',g:'Math',name:'Unit converter',icon:'📏',c:'#22c55e',d:'Length, weight, temperature, speed.',C:Units},
 {id:'currency',g:'Live',name:'Currency exchange',icon:'💱',c:'#0ea5e9',d:'Live rates for 160+ currencies.',C:Currency},
 {id:'weather',g:'Live',name:'Live weather',icon:'🌤️',c:'#f59e0b',d:'Current conditions and 7-day forecast.',C:Weather},
 {id:'news',g:'Live',name:'Live news',icon:'📰',c:'#ef4444',d:'Headlines by category and country.',C:News},
 {id:'todo',g:'Daily',name:'To-do list',icon:'✅',c:'#8b5cf6',d:'Saved in your browser, works offline.',C:Todo},
 {id:'qr',g:'Daily',name:'QR code maker',icon:'🔳',c:'#2563eb',d:'Links, text or Wi-Fi. Download as PNG.',C:QR},
 {id:'password',g:'Daily',name:'Password generator',icon:'🔐',c:'#d946ef',d:'Strong random passwords, made locally.',C:Password},
];
function Clock(){const[n,setN]=useState(new Date());useEffect(()=>{const i=setInterval(()=>setN(new Date()),1000);return()=>clearInterval(i)},[]);
  return <div className="clock"><div className="opacity-75 mb-2">{n.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</div><div className="t">{n.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})}</div></div>}
function Home(){
  const[q,setQ]=useState(''),[g,setG]=useState('All'),nav=useNavigate();useEffect(()=>{document.title='ToolVerse – Smart everyday tools in one place'},[]);
  const list=TOOLS.filter(t=>(g==='All'||t.g===g)&&(t.name+t.d).toLowerCase().includes(q.toLowerCase()));
  return <>
    <section className="hero"><div className="row g-4 align-items-center"><div className="col-lg-7">
      <h1>Every small task, <span>one tab</span>.</h1>
      <p className="fs-5 text-muted my-3" style={{maxWidth:540}}>Calendars, Ramadan timetables, timers, calculators, live weather and news. No sign-up, no clutter.</p>
      <input className="form-control search" style={{maxWidth:460}} placeholder="Search tools, e.g. Ramadan" aria-label="Search tools" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <div className="col-lg-5"><Clock/></div></div></section>
    <div className="d-flex gap-2 flex-wrap mb-4">{['All','Time','Math','Live','Daily'].map(x=><button key={x} className={x===g?'btn-c py-1':'btn-soft py-1'} onClick={()=>setG(x)}>{x}</button>)}</div>
    <section className="row g-3 g-md-4">{list.map(t=><div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={t.id}>
      <button className="tile" style={{'--c':t.c}} onClick={()=>nav('/'+t.id)}><span className="ico">{t.icon}</span><h3>{t.name}</h3><p>{t.d}</p></button></div>)}
      {!list.length&&<p className="text-muted">No tool matches your search.</p>}</section></>}
function ToolPage(){
  const{id}=useParams(),t=TOOLS.find(x=>x.id===id),nav=useNavigate();
  useEffect(()=>{if(t){document.title=t.name+' – ToolVerse';window.scrollTo(0,0)}},[id]);
  if(!t)return <Navigate to="/" replace/>;
  return <div className="pt-4"><button className="btn-soft mb-3" onClick={()=>nav('/')}>← All tools</button>
    <div className="d-flex align-items-center gap-3 mb-4"><span className="ico" style={{'--c':t.c}}>{t.icon}</span><div><h1 className="h2 m-0">{t.name}</h1><div className="text-muted">{t.d}</div></div></div><t.C/></div>}
export default function App(){
  const[dark,setDark]=useState(()=>matchMedia('(prefers-color-scheme: dark)').matches);const nav=()=>{};
  useEffect(()=>{document.documentElement.setAttribute('data-bs-theme',dark?'dark':'light')},[dark]);
  return <HashRouter>
    <nav className="nav-glass sticky-top"><div className="container d-flex align-items-center justify-content-between py-2">
      <Link className="brand" to="/"><span className="logo">✦</span>ToolVerse</Link>
      <div className="d-flex gap-2 align-items-center"><div className="dropdown"><button className="btn-soft py-2" data-bs-toggle="dropdown" aria-expanded="false">All tools ▾</button>
        <ul className="dropdown-menu dropdown-menu-end rounded-4 p-2">{TOOLS.map(t=><li key={t.id}><Link className="dropdown-item rounded-3" to={'/'+t.id}>{t.icon} {t.name}</Link></li>)}</ul></div>
        <button className="btn-soft py-2" aria-label="Toggle dark mode" onClick={()=>setDark(!dark)}>{dark?'☀️':'🌙'}</button></div></div></nav>
    <main className="container pb-4"><Routes><Route path="/" element={<Home/>}/><Route path="/:id" element={<ToolPage/>}/></Routes>
      <footer className="foot text-center">© {new Date().getFullYear()} ToolVerse. Developed by <a href="https://www.linkedin.com/in/wajidzahoor95" target="_blank" rel="noopener noreferrer" className="fw-bold text-decoration-none" style={{color:'var(--brand)'}}>Wajid Khan</a></footer></main></HashRouter>}
