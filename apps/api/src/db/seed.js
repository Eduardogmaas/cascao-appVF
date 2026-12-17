require('dotenv').config();
const bcrypt=require('bcryptjs');
const {pool}=require('./pool');
async function seed(){
  const users=[
    {nome:'Ana Paula Ramos',email:'tutor@cascao.com',senha:'123456',telefone:'(46) 99999-0001',tipo:'tutor'},
    {nome:'Carlos Eduardo',email:'dogwalker@cascao.com',senha:'123456',telefone:'(46) 99999-0002',tipo:'dogwalker'}
  ];
  for(const u of users){
    const hash=await bcrypt.hash(u.senha,12);
    const r=await pool.query(`INSERT INTO usuarios(nome,email,senha_hash,telefone,tipo) VALUES($1,$2,$3,$4,$5)
      ON CONFLICT(email) DO UPDATE SET nome=EXCLUDED.nome RETURNING id,tipo`,[u.nome,u.email,hash,u.telefone,u.tipo]);
    await pool.query(u.tipo==='tutor'?'INSERT INTO tutores(usuario_id) VALUES($1) ON CONFLICT DO NOTHING':'INSERT INTO dogwalkers(usuario_id) VALUES($1) ON CONFLICT DO NOTHING',[r.rows[0].id]);
  }
  console.log('Contas de demonstração criadas. Altere/remova-as antes de produção.');
}
seed().then(()=>pool.end()).catch(e=>{console.error(e);process.exit(1);});
