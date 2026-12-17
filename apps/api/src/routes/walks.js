const router = require('express').Router();
const { z } = require('zod');
const { pool } = require('../db/pool');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);

const createSchema=z.object({
  dogwalkerId:z.string().uuid(), caoId:z.string().uuid(),
  data:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  horaInicio:z.string().regex(/^\d{2}:\d{2}$/),
  duracao:z.coerce.number().int().min(10).max(480),
  local:z.string().trim().min(3).max(300),
  exclusividade:z.boolean().default(false),
  valor:z.coerce.number().min(0).max(999999).optional(),
});
router.post('/',async(req,res,next)=>{
  try{
    if(req.user.tipo!=='tutor')return res.status(403).json({ok:false,message:'Apenas tutores podem solicitar passeios'});
    const p=createSchema.safeParse(req.body);if(!p.success)return res.status(400).json({ok:false,message:p.error.issues[0].message});
    const d=p.data;
    const dog=await pool.query('SELECT id FROM caes WHERE id=$1 AND tutor_id=$2',[d.caoId,req.user.id]);
    if(!dog.rowCount)return res.status(404).json({ok:false,message:'Cão não encontrado para este tutor'});
    const dw=await pool.query('SELECT u.id FROM dogwalkers d JOIN usuarios u ON u.id=d.usuario_id WHERE u.id=$1 AND lower(trim(u.cidade))=lower(trim($2))',[d.dogwalkerId,req.user.cidade]);
    if(!dw.rowCount)return res.status(404).json({ok:false,message:'DogWalker não encontrado na sua cidade'});
    const r=await pool.query(`INSERT INTO passeios(tutor_id,dogwalker_id,cao_id,data_passeio,hora_inicio,duracao_minutos,local_encontro,exclusividade,valor)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id,tutor_id AS "tutorId",dogwalker_id AS "dogwalkerId",cao_id AS "caoId",data_passeio AS data,hora_inicio AS "horaInicio",duracao_minutos AS duracao,local_encontro AS local,status,exclusividade,valor`,
      [req.user.id,d.dogwalkerId,d.caoId,d.data,d.horaInicio,d.duracao,d.local,d.exclusividade,d.valor??null]);
    res.status(201).json({ok:true,data:r.rows[0]});
  }catch(e){next(e);}
});
router.get('/history',async(req,res,next)=>{
  try{
    const column=req.user.tipo==='tutor'?'p.tutor_id':'p.dogwalker_id';
    const r=await pool.query(`SELECT p.id,p.tutor_id AS "tutorId",p.dogwalker_id AS "dogwalkerId",p.cao_id AS "caoId",
      c.nome AS "caoNome",c.porte AS "caoPorte",c.nivel_energia AS "caoEnergia",c.restricoes AS "caoRestricoes",tu.nome AS "tutorNome",u.nome AS "dogwalkerNome",to_char(p.data_passeio,'YYYY-MM-DD') AS data,to_char(p.hora_inicio,'HH24:MI') AS "horaInicio",
      p.duracao_minutos AS duracao,p.local_encontro AS local,p.status,p.exclusividade,p.valor,
      (SELECT json_build_object('nota',a.nota,'comentario',a.comentario) FROM avaliacoes a WHERE a.passeio_id=p.id AND a.autor_id=p.tutor_id) AS "avaliacaoTutor",
      (SELECT json_build_object('nota',a.nota,'comentario',a.comentario) FROM avaliacoes a WHERE a.passeio_id=p.id AND a.autor_id=p.dogwalker_id) AS "avaliacaoDogwalker"
      FROM passeios p JOIN caes c ON c.id=p.cao_id JOIN usuarios u ON u.id=p.dogwalker_id JOIN usuarios tu ON tu.id=p.tutor_id
      WHERE ${column}=$1 AND p.status <> 'cancelado' ORDER BY p.data_passeio DESC,p.hora_inicio DESC`,[req.user.id]);
    res.json({ok:true,data:r.rows});
  }catch(e){next(e);}
});
router.get('/pending',async(req,res,next)=>{
  try{
    if(req.user.tipo!=='dogwalker')return res.status(403).json({ok:false,message:'Apenas DogWalkers'});
    const r=await pool.query(`SELECT p.id,p.tutor_id AS "tutorId",u.nome AS "tutorNome",c.nome AS "caoNome",c.porte AS "caoPorte",
      to_char(p.data_passeio,'YYYY-MM-DD') AS data,to_char(p.hora_inicio,'HH24:MI') AS "horaInicio",p.duracao_minutos AS duracao,p.local_encontro AS local,p.valor,p.exclusividade,c.nivel_energia AS "caoEnergia",c.restricoes AS "caoRestricoes"
      FROM passeios p JOIN usuarios u ON u.id=p.tutor_id JOIN caes c ON c.id=p.cao_id
      WHERE p.dogwalker_id=$1 AND p.status='pendente' ORDER BY p.data_passeio,p.hora_inicio`,[req.user.id]);
    res.json({ok:true,data:r.rows});
  }catch(e){next(e);}
});
router.put('/:id/respond',async(req,res,next)=>{
  try{
    if(req.user.tipo!=='dogwalker')return res.status(403).json({ok:false,message:'Apenas DogWalkers podem responder'});
    const status=req.body.decision==='accept'?'aceito':req.body.decision==='reject'?'recusado':null;
    if(!status)return res.status(400).json({ok:false,message:'decision deve ser accept ou reject'});
    const r=await pool.query("UPDATE passeios SET status=$1 WHERE id=$2 AND dogwalker_id=$3 AND status='pendente' RETURNING id,status",[status,req.params.id,req.user.id]);
    if(!r.rowCount)return res.status(404).json({ok:false,message:'Solicitação não encontrada ou já respondida'});
    res.json({ok:true,data:r.rows[0]});
  }catch(e){next(e);}
});
async function transition(req,res,next,from,to,role){
  try{
    if(role&&req.user.tipo!==role)return res.status(403).json({ok:false,message:'Perfil sem permissão'});
    const owner=req.user.tipo==='tutor'?'tutor_id':'dogwalker_id';
    const condition=Array.isArray(from)?'status = ANY($4::varchar[])':'status = $4';
    const r=await pool.query('UPDATE passeios SET status=$1 WHERE id=$2 AND '+owner+'=$3 AND '+condition+' RETURNING id,status',[to,req.params.id,req.user.id,from]);
    if(!r.rowCount)return res.status(409).json({ok:false,message:'Passeio não encontrado ou transição inválida'});
    res.json({ok:true,data:r.rows[0]});
  }catch(e){next(e);}
}
router.put('/:id/start',(req,res,next)=>transition(req,res,next,'aceito','em_andamento','dogwalker'));
router.put('/:id/finish',(req,res,next)=>transition(req,res,next,'em_andamento','realizado','dogwalker'));
router.put('/:id/cancel',(req,res,next)=>transition(req,res,next,['pendente','aceito'],'cancelado',null));
router.post('/:id/review',async(req,res,next)=>{
  try{
    const p=z.object({nota:z.coerce.number().int().min(1).max(5),comentario:z.string().max(2000).optional()}).safeParse(req.body);
    if(!p.success)return res.status(400).json({ok:false,message:'Nota deve ser de 1 a 5'});
    const walk=await pool.query("SELECT * FROM passeios WHERE id=$1 AND status='realizado' AND (tutor_id=$2 OR dogwalker_id=$2)",[req.params.id,req.user.id]);
    if(!walk.rowCount)return res.status(404).json({ok:false,message:'Passeio concluído não encontrado'});
    const w=walk.rows[0], recipient=req.user.id===w.tutor_id?w.dogwalker_id:w.tutor_id;
    const r=await pool.query('INSERT INTO avaliacoes(passeio_id,autor_id,destinatario_id,nota,comentario) VALUES($1,$2,$3,$4,$5) RETURNING id,nota,comentario',[w.id,req.user.id,recipient,p.data.nota,p.data.comentario||null]);
    res.status(201).json({ok:true,data:r.rows[0]});
  }catch(e){next(e);}
});
module.exports=router;
