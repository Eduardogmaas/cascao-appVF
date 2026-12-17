const path = require('node:path');
require('dotenv').config({ path: process.env.ENV_FILE || path.resolve(__dirname, '../../../../.env') });
const bcrypt = require('bcryptjs');
const { pool } = require('./pool');

async function seed() {
  const users = [
    { nome: 'Ana Paula Ramos', email: 'tutor@cascao.com', senha: '123456', telefone: '(46) 99999-0001', tipo: 'tutor' },
    { nome: 'Carlos Eduardo', email: 'dogwalker@cascao.com', senha: '123456', telefone: '(46) 99999-0002', tipo: 'dogwalker' },
  ];
  for (const user of users) {
    const hash = await bcrypt.hash(user.senha, 12);
    const result = await pool.query(
      "INSERT INTO usuarios(nome,email,senha_hash,telefone,cidade,tipo) VALUES($1,$2,$3,$4,'Dois Vizinhos',$5) ON CONFLICT(email) DO UPDATE SET nome=EXCLUDED.nome,cidade=EXCLUDED.cidade RETURNING id,tipo",
      [user.nome, user.email, hash, user.telefone, user.tipo]
    );
    const id = result.rows[0].id;
    if (user.tipo === 'tutor') {
      await pool.query('INSERT INTO tutores(usuario_id) VALUES($1) ON CONFLICT DO NOTHING', [id]);
    } else {
      await pool.query(
        "INSERT INTO dogwalkers(usuario_id,area_atuacao,experiencia,preco_base) VALUES($1,'Centro, Dois Vizinhos','Perfil demonstrativo para testes',30) ON CONFLICT(usuario_id) DO NOTHING",
        [id]
      );
      const days = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
      for (const day of days) {
        await pool.query(
          'INSERT INTO disponibilidades(dogwalker_id,dia_semana,disponivel) VALUES($1,$2,$3) ON CONFLICT(dogwalker_id,dia_semana) DO NOTHING',
          [id, day, !['sabado', 'domingo'].includes(day)]
        );
      }
    }
  }
  console.log('Contas de demonstração criadas. Altere/remova-as antes de produção.');
}
seed().then(() => pool.end()).catch((error) => { console.error(error); process.exit(1); });
