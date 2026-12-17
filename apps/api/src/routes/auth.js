const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { pool } = require('../db/pool');

const registerSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  senha: z.string().min(6).max(72),
  telefone: z.string().trim().max(20).optional().or(z.literal('')),
  tipo: z.enum(['tutor', 'dogwalker']),
  cidade: z.string().trim().min(2).max(120),
  areaAtuacao: z.string().trim().max(200).optional().default(''),
  experiencia: z.string().max(3000).optional().default(''),
  precoBase: z.coerce.number().min(0).max(999999).optional().default(30),
});
const loginSchema = z.object({ email: z.string().trim().email(), senha: z.string().min(1) });
const publicUser = (row) => ({
  id: row.id, nome: row.nome, email: row.email, telefone: row.telefone,
  tipo: row.tipo, cidade: row.cidade, areaAtuacao: row.area_atuacao || '',
  experiencia: row.experiencia || '', precoBase: Number(row.preco_base ?? 30),
});
const tokenFor = (user) => jwt.sign({ sub: user.id, tipo: user.tipo }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/register', async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: parsed.error.issues[0].message });
  const data = parsed.data;
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const inserted = await client.query(
      'INSERT INTO usuarios(nome,email,senha_hash,telefone,cidade,tipo) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',
      [data.nome, data.email.toLowerCase(), await bcrypt.hash(data.senha, 12), data.telefone || null, data.cidade, data.tipo]
    );
    const row = inserted.rows[0];
    let userRow = row;
    if (data.tipo === 'tutor') {
      await client.query('INSERT INTO tutores(usuario_id) VALUES($1)', [row.id]);
    } else {
      await client.query(
        'INSERT INTO dogwalkers(usuario_id,area_atuacao,experiencia,preco_base) VALUES($1,$2,$3,$4)',
        [row.id, data.areaAtuacao || data.cidade, data.experiencia, data.precoBase]
      );
      const days = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
      for (const day of days) {
        await client.query(
          'INSERT INTO disponibilidades(dogwalker_id,dia_semana,disponivel) VALUES($1,$2,$3)',
          [row.id, day, !['sabado', 'domingo'].includes(day)]
        );
      }
      userRow = { ...row, area_atuacao: data.areaAtuacao || data.cidade, experiencia: data.experiencia, preco_base: data.precoBase };
    }
    await client.query('COMMIT');
    const user = publicUser(userRow);
    res.status(201).json({ ok: true, data: { user, token: tokenFor(user) } });
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK'); } catch {} }
    next(error);
  } finally {
    if (client) client.release();
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, message: 'Informe e-mail e senha válidos' });
    const result = await pool.query(
      'SELECT u.*,d.area_atuacao,d.experiencia,d.preco_base FROM usuarios u LEFT JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.email=$1',
      [parsed.data.email.toLowerCase()]
    );
    const row = result.rows[0];
    if (!row || !(await bcrypt.compare(parsed.data.senha, row.senha_hash))) {
      return res.status(401).json({ ok: false, message: 'E-mail ou senha incorretos' });
    }
    const user = publicUser(row);
    res.json({ ok: true, data: { user, token: tokenFor(user) } });
  } catch (error) {
    next(error);
  }
});
module.exports = router;
