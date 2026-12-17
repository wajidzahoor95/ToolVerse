import app from './app.js';import {cfg} from './config.js';
const server=app.listen(cfg.port,()=>console.log(`ToolVerse API running on http://localhost:${cfg.port} (${cfg.env})`));
server.requestTimeout=15000;server.headersTimeout=10000;
if(!cfg.newsKey)console.warn('FREENEWS_API_KEY not set: news will use the fallback source.');
const stop=sig=>{console.log(`${sig} received, shutting down`);server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),8000).unref()};
['SIGINT','SIGTERM'].forEach(s=>process.on(s,()=>stop(s)));
process.on('unhandledRejection',e=>console.error('Unhandled rejection:',e));
