/* Base URL of the API, from the root .env (VITE_API_URL).
   Empty  -> same server (local dev proxy, or one Render service serving site + API).
   Filled -> separate API host, e.g. site on Netlify and API on Render. */
const base=String(import.meta.env.VITE_API_URL||'').trim().replace(/\/+$/,'');
export const api=path=>base+path;
export const AUTHOR={name:import.meta.env.VITE_AUTHOR_NAME||'Wajid Khan',url:import.meta.env.VITE_AUTHOR_URL||'https://www.linkedin.com/in/wajidzahoor95'};
