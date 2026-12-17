const router = require('express').Router();
const { z } = require('zod');
const { pool } = require('../db/pool');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);

const schema = z.object({
  nome: z.string().trim().min(1).max(80),
  raca: z.string().max(80).optional().nullable(),
  porte: z.enum(['pequeno','medio','grande']),
  idade: z.coerce.number().int().min(0).max(30).optional().nullable(),
  nivelEnergia: z.enum(['baixo','medio','alto']).optional().nullable(),
  restricoes: z.string().max(2000).optional().nullable(),
});
router.get('/', async (req,res,next) => {
  try {
    if (req.user.tipo !== 'tutor') return res.status(403).json({ok:false,message:'Apenas tutores podem consultar cães'});
    const r = await pool.query('SELECT id,nome,raca,porte,idade,nivel_energia AS "nivelEnergia",restricoes FROM caes WHERE tutor_id=$1 ORDER BY criado_em DESC',[req.user.id]);
    res.json({ok:true,data:r.rows});
  } catch(e){next(e);}
});
router.post('/', async(req,res,next)=>{
  try {
    if(req.user.tipo!=='tutor') return res.status(403).json({ok:false,message:'Apenas tutores podem cadastrar cães'});
    const p=schema.safeParse(req.body); if(!p.success) return res.status(400).json({ok:false,message:p.error.issues[0].message});
    const d=p.data;
    const r=await pool.query('INSERT INTO caes(tutor_id,nome,raca,porte,idade,nivel_energia,restricoes) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,nome,raca,porte,idade,nivel_energia AS "nivelEnergia",restricoes',[req.user.id,d.nome,d.raca||null,d.porte,d.idade??null,d.nivelEnergia??null,d.restricoes||null]);
    res.status(201).json({ok:true,data:r.rows[0]});
  }catch(e){next(e);}
});
router.delete('/:id',async(req,res,next)=>{
  try{
    const r=await pool.query('DELETE FROM caes WHERE id=$1 AND tutor_id=$2 RETURNING id',[req.params.id,req.user.id]);
    if(!r.rowCount)return res.status(404).json({ok:false,message:'Cão não encontrado'});
    res.json({ok:true,data:{deleted:true}});
  }catch(e){next(e);}
});
module.exports=router;
