import dotenv from 'dotenv';import path from 'node:path';import {fileURLToPath} from 'node:url';
/* One settings file for the whole project: <project root>/.env.
   On Render / Docker there is no file, so the host's environment variables are used (they always win). */
dotenv.config({path:path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../.env'),quiet:true});
const env=process.env,list=v=>(v||'').split(',').map(s=>s.trim().replace(/\/+$/,'')).filter(Boolean);
/* every outbound URL comes from .env (with a safe default) and must be http(s) */
const url=(name,fallback)=>{const v=(env[name]||fallback).trim().replace(/\/+$/,'');
  try{if(!/^https?:$/.test(new URL(v).protocol))throw 0}catch{throw new Error(`${name} in .env must be a full http(s) URL`)}return v};
const nodeEnv=env.NODE_ENV||'development';
export const cfg={
  env:nodeEnv,
  isProd:nodeEnv==='production',
  port:Number(env.PORT)||5000,
  origins:list(env.CLIENT_ORIGIN),
  trustProxy:Number(env.TRUST_PROXY)||0,
  newsKey:(env.FREENEWS_API_KEY||'').trim(),
  newsUrl:url('FREENEWS_API_URL','https://api.freenewsapi.io/v1/news'),
  urls:{
    fx:url('FX_API_URL','https://open.er-api.com/v6/latest/USD'),
    weather:url('WEATHER_API_URL','https://api.open-meteo.com/v1/forecast'),
    geocode:url('GEOCODE_API_URL','https://geocoding-api.open-meteo.com/v1/search'),
    reverse:url('REVERSE_GEOCODE_API_URL','https://api.bigdatacloud.net/data/reverse-geocode-client'),
    prayer:url('PRAYER_API_URL','https://api.aladhan.com/v1'),
    hn:url('HACKERNEWS_API_URL','https://hacker-news.firebaseio.com/v0'),
    hnWeb:url('HACKERNEWS_WEB_URL','https://news.ycombinator.com'),
  },
};
/* CORS allow-list. Exact origins, plus optional wildcards like https://*--my-site.netlify.app */
const rx=o=>new RegExp('^'+o.split('*').map(s=>s.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('[a-z0-9-]+')+'$','i');
const exact=new Set(cfg.origins.filter(o=>!o.includes('*'))),wild=cfg.origins.filter(o=>o.includes('*')).map(rx);
export const originAllowed=o=>!o||exact.has(o)||wild.some(r=>r.test(o));
