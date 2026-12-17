import {useFetch,Err,Load,useLoc,LocationPicker} from '../common.jsx';
const WMO=c=>c===0?['☀️','Clear sky']:c<3?['⛅','Partly cloudy']:c<4?['☁️','Overcast']:c<50?['🌫️','Fog']:c<60?['🌦️','Drizzle']:c<70?['🌧️','Rain']:c<80?['❄️','Snow']:c<90?['🌧️','Showers']:['⛈️','Thunderstorm'];
export default function Weather(){
  const[loc,setLoc]=useLoc();
  const{data,error,loading}=useFetch(`/api/weather?lat=${loc.lat}&lon=${loc.lon}`,[loc]);
  const cur=data?.current,[ic,desc]=cur?WMO(cur.weather_code):[];
  return <div className="panel" style={{'--c':'#f59e0b'}}>
    <LocationPicker loc={loc} setLoc={setLoc}/>
    {loading?<Load/>:error?<Err/>:<>
      <div className="row align-items-center g-3 mb-4"><div className="col-12 col-md-6"><h2 className="mb-1">{loc.name}</h2><div className="text-muted">{desc}</div>
        <div className="big text-start mt-2">{Math.round(cur.temperature_2m)}°C</div></div>
        <div className="col-12 col-md-6"><div className="wx mb-3">{ic}</div>
        <div className="d-flex gap-4 text-muted flex-wrap"><span>Feels like <b className="text-body">{Math.round(cur.apparent_temperature)}°</b></span><span>Humidity <b className="text-body">{cur.relative_humidity_2m}%</b></span><span>Wind <b className="text-body">{cur.wind_speed_10m} km/h</b></span></div></div></div>
      <div className="row g-2">{data.daily.time.map((d,i)=><div className="col-6 col-sm-4 col-lg" key={d}><div className="text-center p-3 rounded-4" style={{background:'var(--bg)'}}>
        <div className="text-muted small">{new Date(d).toLocaleDateString(undefined,{weekday:'short'})}</div><div className="fs-3">{WMO(data.daily.weather_code[i])[0]}</div>
        <b>{Math.round(data.daily.temperature_2m_max[i])}°</b> <span className="text-muted">{Math.round(data.daily.temperature_2m_min[i])}°</span></div></div>)}</div></>}
  </div>}
