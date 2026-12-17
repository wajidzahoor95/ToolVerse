import {defineConfig,loadEnv} from 'vite';import react from '@vitejs/plugin-react';
/* Reads the ONE root .env (envDir '..'). Vite only exposes variables starting with VITE_,
   so server secrets such as FREENEWS_API_KEY can never end up in the website bundle. */
export default defineConfig(({mode})=>{
  const env=loadEnv(mode,'..',''),apiUrl=(env.VITE_API_URL||'').trim().replace(/\/+$/,'');
  /* When the site is hosted on its own (Netlify) the browser may only talk to itself + the API in VITE_API_URL */
  const netlifyHeaders={name:'toolverse-netlify-headers',generateBundle(){
    if(!apiUrl)return;
    const csp=["default-src 'self'","script-src 'self'","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",`connect-src 'self' ${apiUrl}`,"object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'"].join('; ');
    this.emitFile({type:'asset',fileName:'_headers',source:`/*\n  Content-Security-Policy: ${csp}\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: geolocation=(self), camera=(), microphone=()\n  Strict-Transport-Security: max-age=31536000; includeSubDomains\n`})}};
  return{
    envDir:'..',
    plugins:[react(),netlifyHeaders],
    server:{port:5173,proxy:{'/api':`http://localhost:${env.PORT||5000}`}},
    build:{sourcemap:false},
  }});
