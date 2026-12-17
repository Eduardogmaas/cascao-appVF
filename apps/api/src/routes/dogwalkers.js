const router=require('express').Router();
const {pool}=require('../db/pool');
const {authenticate}=require('../middleware/auth');
router.get('/',authenticate,async(req,res,next)=>{
 try{
  if(req.user.tipo!=='tutor')return res.status(403).json({ok:false,message:'Apenas tutores podem consultar dogwalkers'});
  const q=await pool.query(`SELECT u.id,u.nome,u.telefone,u.cidade,d.area_atuacao AS "areaAtuacao",d.experiencia,d.preco_base AS "precoBase",d.nota_media AS "notaMedia",
  (SELECT COUNT(*)::int FROM avaliacoes a WHERE a.destinatario_id=u.id) AS "totalAvaliacoes"
  FROM usuarios u JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.tipo='dogwalker' AND lower(trim(u.cidade))=lower(trim($1)) ORDER BY d.nota_media DESC,u.nome`,[req.user.cidade]);
  res.json({ok:true,data:q.rows.map(x=>({...x,precoBase:Number(x.precoBase),notaMedia:Number(x.notaMedia)}))});
 }catch(e){next(e);}
});
router.get('/:id',authenticate,async(req,res,next)=>{
 try{
  const q=await pool.query(`SELECT u.id,u.nome,u.telefone,u.cidade,d.area_atuacao AS "areaAtuacao",d.experiencia,d.preco_base AS "precoBase",d.nota_media AS "notaMedia",
  (SELECT COUNT(*)::int FROM avaliacoes a WHERE a.destinatario_id=u.id) AS "totalAvaliacoes"
  FROM usuarios u JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.id=$1`,[req.params.id]);
  if(!q.rowCount)return res.status(404).json({ok:false,message:'DogWalker não encontrado'});
  const x=q.rows[0];res.json({ok:true,data:{...x,precoBase:Number(x.precoBase),notaMedia:Number(x.notaMedia)}});
 }catch(e){next(e);}
});
module.exports=router;
