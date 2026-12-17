# ToolVerse (full stack)

React (Vite) frontend + Node.js / Express API. The browser never talks to third-party APIs or sees your keys.

## Run on your computer (PowerShell)
```powershell
cd toolverse
npm install          # root tools (concurrently)
npm run setup        # installs server + client packages
npm run dev          # API on :5000, website on http://localhost:5173
```

## Run as a production site
```powershell
npm run build        # builds client/dist
npm start            # one server on http://localhost:5000 serves the site and /api
```

## Settings (`server/.env`, copy from `server/.env.example`)
| Variable | Meaning |
|---|---|
| PORT | Server port (default 5000) |
| NODE_ENV | `development` or `production` (`npm start` sets production) |
| CLIENT_ORIGIN | Allowed website origins for the API, comma separated. Only needed if the frontend is on another domain |
| TRUST_PROXY | `1` when behind Nginx, Render, Railway, Cloudflare, etc. |
| FREENEWS_API_KEY / FREENEWS_API_URL | Your freenewsapi.io key and endpoint |

## API
`GET /api/health` · `/api/currency` · `/api/weather?lat&lon` · `/api/geocode?q` · `/api/reverse?lat&lon` · `/api/prayer?lat&lon&year&month&method` · `/api/news?category&country&page`

## Security in place
- API keys live only in `server/.env` (git-ignored), never in the browser bundle
- Helmet: strict Content-Security-Policy, nosniff, frame blocking, referrer policy, HSTS
- Rate limiting: 600 requests / 15 min per IP, and 30 / min on city search
- Strict input validation (Zod): unknown parameters, wrong types and out-of-range values are rejected with 400
- CORS allow-list, GET only; 10 KB body limit; request timeouts
- Fixed upstream hosts only (no user-supplied URLs, so no SSRF); upstream calls time out after 8 s
- News links must be http(s) and images https, which blocks `javascript:` links
- Errors never leak stack traces; graceful shutdown; responses are cached to protect upstream quotas
- `npm audit --omit=dev` reports 0 known vulnerabilities for the server

## Before going live
1. Put the site behind HTTPS (Render, Railway, Fly.io, a VPS with Nginx + Let's Encrypt) and set `TRUST_PROXY=1`.
2. Regenerate your freenewsapi.io key (it was shared in chat) and put the new one in the host's environment settings, not in a file.
3. Confirm the freenewsapi.io endpoint, header and parameters in `server/src/routes.js` (news section). If it fails, the site falls back to Hacker News.

## Tests
`npm test` checks security headers, input validation and 404 handling.

## Docker
```
docker build -t toolverse .
docker run -p 5000:5000 -e FREENEWS_API_KEY=your_key -e TRUST_PROXY=1 toolverse
```
Use `TRUST_PROXY=1` only behind a proxy.
