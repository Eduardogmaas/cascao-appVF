const router = require('express').Router();
const { pool } = require('../db/pool');
const { authenticate } = require('../middleware/auth');
router.get('/search', async(req,res,next)=>{
  try {
    const lat=Number(req.query.lat), lng=Number(req.query.lng), radius=Math.min(Math.max(Number(req.query.raioKm)||5,1),100);
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180) return res.status(400).json({ok:false,message:'Coordenadas válidas são obrigatórias'});
    const r=await pool.query(`
      SELECT u.id,u.nome,u.telefone,d.area_atuacao AS "areaAtuacao",d.experiencia,
      d.nota_media AS "notaMedia",
      (6371 * acos(LEAST(1,GREATEST(-1,sin(radians($1))*sin(radians(d.latitude))+cos(radians($1))*cos(radians(d.latitude))*cos(radians(d.longitude-$2)))))) AS "distanciaKm"
      FROM dogwalkers d JOIN usuarios u ON u.id=d.usuario_id
      WHERE d.documento_verificado=TRUE AND d.latitude IS NOT NULL AND d.longitude IS NOT NULL
      AND (6371 * acos(LEAST(1,GREATEST(-1,sin(radians($1))*sin(radians(d.latitude))+cos(radians($1))*cos(radians(d.latitude))*cos(radians(d.longitude-$2)))))) <= $3
      ORDER BY "distanciaKm" ASC LIMIT 50
    `,[lat,lng,radius]);
    res.json({ok:true,data:r.rows});
  }catch(e){next(e);}
});
router.get('/:id',authenticate,async(req,res,next)=>{
  try{
    const r=await pool.query('SELECT u.id,u.nome,u.telefone,d.area_atuacao AS "areaAtuacao",d.experiencia,d.nota_media AS "notaMedia" FROM dogwalkers d JOIN usuarios u ON u.id=d.usuario_id WHERE u.id=$1',[req.params.id]);
    if(!r.rowCount)return res.status(404).json({ok:false,message:'DogWalker não encontrado'});
    res.json({ok:true,data:r.rows[0]});
  }catch(e){next(e);}
});
module.exports=router;
