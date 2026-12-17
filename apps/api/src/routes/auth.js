const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { pool } = require('../db/pool');
const registerSchema = z.object({
 nome:z.string().trim().min(2).max(120), email:z.string().trim().email().max(180),
 senha:z.string().min(6).max(72), telefone:z.string().trim().max(20).optional().or(z.literal('')),
 tipo:z.enum(['tutor','dogwalker']), cidade:z.string().trim().min(2).max(120),
 areaAtuacao:z.string().trim().max(200).optional().default(''), experiencia:z.string().max(3000).optional().default(''),
 precoBase:z.coerce.number().min(0).max(999999).optional().default(30)
});
const loginSchema=z.object({email:z.string().trim().email(),senha:z.string().min(1)});
const publicUser=r=>({id:r.id,nome:r.nome,email:r.email,telefone:r.telefone,tipo:r.tipo,cidade:r.cidade,areaAtuacao:r.area_atuacao||'',experiencia:r.experiencia||'',precoBase:Number(r.preco_base||30)});
const tokenFor=u=>jwt.sign({sub:u.id,tipo:u.tipo},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
router.post('/register',async(req,res,next)=>{
 try{
  const p=registerSchema.safeParse(req.body);if(!p.success)return res.status(400).json({ok:false,message:p.error.issues[0].message});
  const d=p.data, client=await pool.connect();
  try{
   await client.query('BEGIN');
   const q=await client.query('INSERT INTO usuarios(nome,email,senha_hash,telefone,cidade,tipo) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[d.nome,d.email.toLowerCase(),await bcrypt.hash(d.senha,12),d.telefone||null,d.cidade,d.tipo]);
   const u=q.rows[0];
   if(d.tipo==='tutor') await client.query('INSERT INTO tutores(usuario_id) VALUES($1)',[u.id]);
   else await client.query('INSERT INTO dogwalkers(usuario_id,area_atuacao,experiencia,preco_base) VALUES($1,$2,$3,$4)',[u.id,d.areaAtuacao||d.cidade,d.experiencia,d.precoBase]);
   await client.query('COMMIT');const user=publicUser(u);res.status(201).json({ok:true,data:{user,token:tokenFor(user)}});
  }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
 }catch(e){next(e);}
});
router.post('/login',async(req,res,next)=>{
 try{
  const p=loginSchema.safeParse(req.body);if(!p.success)return res.status(400).json({ok:false,message:'Informe e-mail e senha válidos'});
  const q=await pool.query('SELECT u.*,d.area_atuacao,d.experiencia,d.preco_base FROM usuarios u LEFT JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.email=$1',[p.data.email.toLowerCase()]);
  const row=q.rows[0];if(!row||!(await bcrypt.compare(p.data.senha,row.senha_hash)))return res.status(401).json({ok:false,message:'E-mail ou senha incorretos'});
  const user=publicUser(row);res.json({ok:true,data:{user,token:tokenFor(user)}});
 }catch(e){next(e);}
});
module.exports=router;
