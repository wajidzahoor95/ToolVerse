import express from 'express';import helmet from 'helmet';import cors from 'cors';import compression from 'compression';import morgan from 'morgan';
import rateLimit from 'express-rate-limit';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {cfg,originAllowed} from './config.js';import {AppError} from './lib.js';import api from './routes.js';
const dist=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../client/dist');
const app=express();
app.disable('x-powered-by');app.set('trust proxy',cfg.trustProxy);
app.use(helmet({
  contentSecurityPolicy:{useDefaults:true,directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'",'https://fonts.googleapis.com'],
    fontSrc:["'self'",'https://fonts.gstatic.com'],imgSrc:["'self'",'data:','https:'],connectSrc:["'self'"],objectSrc:["'none'"],frameAncestors:["'none'"],
    baseUri:["'self'"],formAction:["'self'"],'upgrade-insecure-requests':cfg.isProd&&cfg.trustProxy?[]:null}},
  crossOriginEmbedderPolicy:false,referrerPolicy:{policy:'strict-origin-when-cross-origin'}}));
app.use(compression());
app.use(morgan(cfg.isProd?'combined':'dev'));
app.use('/api',(req,res,next)=>{res.setHeader('Cross-Origin-Resource-Policy','cross-origin');next()});
app.use('/api',cors({origin:(o,cb)=>cb(null,originAllowed(o)),methods:['GET'],maxAge:600}));
app.use(express.json({limit:'10kb'}));
const limit=(windowMs,max)=>rateLimit({windowMs,max,standardHeaders:true,legacyHeaders:false,message:{error:'Too many requests. Please slow down and try again shortly.'}});
app.use('/api',limit(15*60*1000,600));
app.use(['/api/geocode','/api/reverse'],limit(60*1000,30));
app.use('/api/news',limit(60*1000,20));
app.use('/api',api);
app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}));
app.use(express.static(dist,{maxAge:'7d',setHeaders:(res,p)=>{if(p.endsWith('.html'))res.setHeader('Cache-Control','no-cache')}}));
app.get('*',(req,res,next)=>path.extname(req.path)?next():res.sendFile(path.join(dist,'index.html'),e=>e&&next()));
app.use((req,res)=>res.status(404).type('text').send('Not found'));
app.use((err,req,res,next)=>{
  const status=err instanceof AppError?err.status:err.type==='entity.too.large'?413:500;
  if(status===500)console.error(err);
  res.status(status).json({error:status===500?'Something went wrong on our side.':err.message})});
export default app;
