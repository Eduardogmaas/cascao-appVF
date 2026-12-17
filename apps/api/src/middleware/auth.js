const jwt = require('jsonwebtoken');
const { pool } = require('../db/pool');

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ ok: false, message: 'Autenticação necessária' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query(
      'SELECT id,nome,email,telefone,cidade,tipo FROM usuarios WHERE id=$1',
      [payload.sub]
    );
    if (!result.rowCount) return res.status(401).json({ ok: false, message: 'Sessão inválida' });
    req.user = result.rows[0];
    next();
  } catch {
    return res.status(401).json({ ok: false, message: 'Token inválido ou expirado' });
  }
}
module.exports = { authenticate };
