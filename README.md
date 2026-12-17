# ToolVerse (full stack)

React (Vite) website + Node.js / Express API. The browser never talks to third-party APIs and never sees your keys.

## ONE settings file: `.env` (project root)
Copy `.env.example` to `.env` and fill it in. It holds every API key and every API URL.
- **SERVER** variables (key, upstream API URLs, CORS) are private and only read by the Node server.
- **CLIENT** variables must start with `VITE_` and are public (only `VITE_API_URL` and the author link).
- `.env` is git-ignored. Never commit it. Only `.env.example` goes to GitHub.

| Variable | Meaning |
|---|---|
| PORT / NODE_ENV | Server port / `development` or `production` |
| CLIENT_ORIGIN | Websites allowed to call the API, comma separated, no trailing slash. Wildcard allowed: `https://*--my-site.netlify.app` |
| TRUST_PROXY | `0` on your PC, `1` on Render |
| FREENEWS_API_KEY / FREENEWS_API_URL | freenewsapi.io key (secret) and endpoint |
| FX_API_URL, WEATHER_API_URL, GEOCODE_API_URL, REVERSE_GEOCODE_API_URL, PRAYER_API_URL, HACKERNEWS_API_URL, HACKERNEWS_WEB_URL | Data providers (defaults are already correct) |
| VITE_API_URL | Where the website finds the API. **Empty** locally / single server. **Render URL** when the site is on Netlify |

## 1) Run on your PC (PowerShell)
```powershell
copy .env.example .env      # then paste your FREENEWS_API_KEY inside .env
npm install
npm run setup
npm run dev                 # API :5000, website http://localhost:5173
```
Production-style on one server: `npm run build` then `npm start` (http://localhost:5000).

## 2) Deploy the API on Render
1. Push the repo to GitHub, then Render > New > **Blueprint** (uses `render.yaml`), or New > Web Service with
   Build `npm --prefix server ci --omit=dev`, Start `npm --prefix server start`, Health check `/api/health`.
2. Environment (Dashboard > Environment): `FREENEWS_API_KEY`, `CLIENT_ORIGIN=https://<your-site>.netlify.app`, `TRUST_PROXY=1`, `NODE_ENV=production`.
3. Copy your service URL, e.g. `https://toolverse-api.onrender.com`.

## 3) Deploy the website on Netlify
1. Netlify > Add new site > Import from GitHub (`netlify.toml` already sets build + publish folder).
2. Site settings > Environment variables: `VITE_API_URL=https://toolverse-api.onrender.com` (no trailing slash).
3. Deploy. Then put the Netlify URL in Render's `CLIENT_ORIGIN` (step 2 above) and redeploy Render.
`VITE_*` values are baked in at build time, so after changing `VITE_API_URL` trigger a new Netlify deploy.

Free Render services sleep when idle; the first request after a pause can take ~30-60 s.

## Docker (single container: site + API)
```
docker build -t toolverse .
docker run -p 5000:5000 -e FREENEWS_API_KEY=your_key -e TRUST_PROXY=1 toolverse
```

## API
`GET /api/health` · `/api/currency` · `/api/weather?lat&lon` · `/api/geocode?q` · `/api/reverse?lat&lon` · `/api/prayer?lat&lon&year&month&method` · `/api/news?category&country&page`

## Security in place
- Keys live only in `.env` / the host's environment settings, never in the browser bundle or Git
- Helmet CSP, nosniff, frame blocking, referrer policy, HSTS; Netlify gets the same headers via a generated `_headers` file
- CORS allow-list (exact origins + safe wildcards), GET only; rate limiting; Zod input validation (unknown params rejected)
- Upstream URLs are fixed in `.env` (no user-supplied URLs, so no SSRF) and must be http(s); 8 s upstream timeout
- News links must be http(s) and images https; errors never leak stack traces; responses are cached

## Tests
`npm test` (9 tests: security headers, validation, 404s, prayer fallback, CORS for Netlify, env-driven URLs).
