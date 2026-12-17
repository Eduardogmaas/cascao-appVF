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
  tipo: z.enum(['tutor','dogwalker']),
});
const loginSchema = z.object({ email: z.string().trim().email(), senha: z.string().min(1) });

function issueToken(user) {
  return jwt.sign({ sub: user.id, tipo: user.tipo }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}
function publicUser(row) {
  return { id: row.id, nome: row.nome, email: row.email, telefone: row.telefone, tipo: row.tipo };
}

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, message: parsed.error.issues[0].message });
    const data = parsed.data;
    const email = data.email.toLowerCase();
    const hash = await bcrypt.hash(data.senha, 12);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        'INSERT INTO usuarios(nome,email,senha_hash,telefone,tipo) VALUES($1,$2,$3,$4,$5) RETURNING id,nome,email,telefone,tipo',
        [data.nome,email,hash,data.telefone || null,data.tipo]
      );
      const user = inserted.rows[0];
      await client.query(data.tipo === 'tutor'
        ? 'INSERT INTO tutores(usuario_id) VALUES($1)'
        : 'INSERT INTO dogwalkers(usuario_id) VALUES($1)', [user.id]);
      await client.query('COMMIT');
      res.status(201).json({ ok: true, data: { user: publicUser(user), token: issueToken(user) } });
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ ok: false, message: 'Informe e-mail e senha válidos' });
    const { email, senha } = parsed.data;
    const result = await pool.query('SELECT * FROM usuarios WHERE email=$1', [email.toLowerCase()]);
    const row = result.rows[0];
    if (!row || !(await bcrypt.compare(senha,row.senha_hash))) {
      return res.status(401).json({ ok: false, message: 'E-mail ou senha incorretos' });
    }
    res.json({ ok: true, data: { user: publicUser(row), token: issueToken(row) } });
  } catch (e) { next(e); }
});
module.exports = router;
