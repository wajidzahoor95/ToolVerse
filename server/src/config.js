import 'dotenv/config';
const list=v=>(v||'').split(',').map(s=>s.trim()).filter(Boolean);
export const cfg={
  env:process.env.NODE_ENV||'development',
  isProd:process.env.NODE_ENV==='production',
  port:Number(process.env.PORT)||5000,
  origins:list(process.env.CLIENT_ORIGIN),
  trustProxy:Number(process.env.TRUST_PROXY)||0,
  newsKey:process.env.FREENEWS_API_KEY||'',
  newsUrl:process.env.FREENEWS_API_URL||'https://api.freenewsapi.io/v1/news',
};
