const router = require('express').Router();
const { z } = require('zod');
const { pool } = require('../db/pool');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res, next) => {
  try {
    if (req.user.tipo !== 'tutor') return res.status(403).json({ ok: false, message: 'Apenas tutores podem consultar DogWalkers' });
    const result = await pool.query(
      "SELECT u.id,u.nome,u.cidade,d.area_atuacao AS \"areaAtuacao\",d.experiencia,d.preco_base AS \"precoBase\",d.nota_media AS \"notaMedia\",(SELECT COUNT(*)::int FROM avaliacoes a WHERE a.destinatario_id=u.id) AS \"totalAvaliacoes\",(SELECT COALESCE(json_agg(json_build_object('id',recent.id,'nota',recent.nota,'comentario',recent.comentario,'criadoEm',recent.criado_em) ORDER BY recent.criado_em DESC),'[]'::json) FROM (SELECT id,nota,comentario,criado_em FROM avaliacoes WHERE destinatario_id=u.id ORDER BY criado_em DESC LIMIT 5) recent) AS avaliacoes FROM usuarios u JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.tipo='dogwalker' AND lower(trim(u.cidade))=lower(trim($1)) ORDER BY d.nota_media DESC,u.nome",
      [req.user.cidade]
    );
    res.json({ ok: true, data: result.rows.map((row) => ({ ...row, precoBase: Number(row.precoBase), notaMedia: Number(row.notaMedia) })) });
  } catch (error) {
    next(error);
  }
});

router.get('/availability', authenticate, async (req, res, next) => {
  try {
    if (req.user.tipo !== 'dogwalker') return res.status(403).json({ ok: false, message: 'Apenas DogWalkers' });
    const result = await pool.query('SELECT dia_semana AS dia,disponivel FROM disponibilidades WHERE dogwalker_id=$1', [req.user.id]);
    const days = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
    const value = Object.fromEntries(days.map((day) => [day, false]));
    result.rows.forEach((row) => { value[row.dia] = row.disponivel; });
    res.json({ ok: true, data: value });
  } catch (error) {
    next(error);
  }
});

router.put('/availability', authenticate, async (req, res, next) => {
  try {
    if (req.user.tipo !== 'dogwalker') return res.status(403).json({ ok: false, message: 'Apenas DogWalkers' });
    const days = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
    const parsed = z.record(z.boolean()).safeParse(req.body);
    if (!parsed.success || Object.keys(parsed.data).some((key) => !days.includes(key))) {
      return res.status(400).json({ ok: false, message: 'Informe os dias da semana válidos' });
    }
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const day of days) {
        await client.query(
          'INSERT INTO disponibilidades(dogwalker_id,dia_semana,disponivel) VALUES($1,$2,$3) ON CONFLICT(dogwalker_id,dia_semana) DO UPDATE SET disponivel=EXCLUDED.disponivel',
          [req.user.id, day, !!parsed.data[day]]
        );
      }
      await client.query('COMMIT');
      res.json({ ok: true, data: Object.fromEntries(days.map((day) => [day, !!parsed.data[day]])) });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    if (req.user.tipo !== 'tutor') return res.status(403).json({ ok: false, message: 'Apenas tutores podem consultar perfis' });
    const result = await pool.query(
      "SELECT u.id,u.nome,u.cidade,d.area_atuacao AS \"areaAtuacao\",d.experiencia,d.preco_base AS \"precoBase\",d.nota_media AS \"notaMedia\",(SELECT COUNT(*)::int FROM avaliacoes a WHERE a.destinatario_id=u.id) AS \"totalAvaliacoes\",(SELECT COALESCE(json_agg(json_build_object('id',recent.id,'nota',recent.nota,'comentario',recent.comentario,'criadoEm',recent.criado_em) ORDER BY recent.criado_em DESC),'[]'::json) FROM (SELECT id,nota,comentario,criado_em FROM avaliacoes WHERE destinatario_id=u.id ORDER BY criado_em DESC LIMIT 5) recent) AS avaliacoes FROM usuarios u JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.id=$1 AND lower(trim(u.cidade))=lower(trim($2))",
      [req.params.id, req.user.cidade]
    );
    if (!result.rowCount) return res.status(404).json({ ok: false, message: 'DogWalker não encontrado na sua cidade' });
    const row = result.rows[0];
    res.json({ ok: true, data: { ...row, precoBase: Number(row.precoBase), notaMedia: Number(row.notaMedia) } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
