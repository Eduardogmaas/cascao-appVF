const path = require('node:path');
require('dotenv').config({ path: process.env.ENV_FILE || path.resolve(__dirname, '../../../.env') });
const express=require('express');
const cors=require('cors');
const helmet=require('helmet');
const rateLimit=require('express-rate-limit');
const {pool}=require('./db/pool');
const authRoutes=require('./routes/auth');
const dogRoutes=require('./routes/dogs');
const dogwalkerRoutes=require('./routes/dogwalkers');
const walkRoutes=require('./routes/walks');
const {notFound,errorHandler}=require('./middleware/errors');

if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32) throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres');
const app=express();
const origins=(process.env.CORS_ORIGIN||'http://localhost:8080,http://localhost:19006').split(',').map(s=>s.trim());
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({origin:(origin,cb)=>!origin||origins.includes('*')||origins.includes(origin)?cb(null,true):cb(new Error('Origem não permitida pelo CORS')),credentials:true}));
app.use(express.json({limit:'1mb'}));
app.get('/health',async(req,res)=>{
  try{await pool.query('SELECT 1');res.json({ok:true,status:'healthy',database:'connected'});}
  catch{res.status(503).json({ok:false,status:'unhealthy',database:'disconnected'});}
});
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}),authRoutes);
app.use('/api/dogs',dogRoutes);
app.use('/api/dogwalkers',dogwalkerRoutes);
app.use('/api/walks',walkRoutes);
app.use(notFound);
app.use(errorHandler);
const port=Number(process.env.PORT||3000);
const server=app.listen(port,'0.0.0.0',()=>console.log(`CasCão API ouvindo na porta ${port}`));
async function shutdown(){server.close(async()=>{await pool.end();process.exit(0);});}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
