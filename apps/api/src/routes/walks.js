const router = require('express').Router();
const { z } = require('zod');
const { pool } = require('../db/pool');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
const EXCLUSIVE_FEE = 15;
const DAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function validTime(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hours, minutes] = value.split(':').map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}
function dayForDate(value) {
  return DAYS[new Date(value + 'T00:00:00.000Z').getUTCDay()];
}
const createSchema = z.object({
  dogwalkerId: z.string().uuid(),
  caoId: z.string().uuid(),
  data: z.string().refine(validDate, 'Data inválida'),
  horaInicio: z.string().refine(validTime, 'Horário inválido'),
  duracao: z.coerce.number().int().min(10).max(480),
  local: z.string().trim().min(3).max(300),
  exclusividade: z.boolean().default(false),
  valor: z.coerce.number().min(0).max(999999).optional(),
});

async function availabilityFor(client, dogwalkerId, date) {
  const day = dayForDate(date);
  const result = await client.query(
    'SELECT disponivel FROM disponibilidades WHERE dogwalker_id=$1 AND dia_semana=$2',
    [dogwalkerId, day]
  );
  return result.rowCount > 0 && result.rows[0].disponivel === true;
}

async function overlappingWalks(client, dogwalkerId, date, time, duration, excludeId) {
  const result = await client.query(
    "SELECT id, exclusividade FROM passeios WHERE dogwalker_id=$1 AND status IN ('aceito','em_andamento') AND data_passeio BETWEEN ($2::date - 1) AND ($2::date + 1) AND ($5::uuid IS NULL OR id<>$5) AND (data_passeio + hora_inicio, data_passeio + hora_inicio + duracao_minutos * INTERVAL '1 minute') OVERLAPS ($2::date + $3::time, $2::date + $3::time + $4 * INTERVAL '1 minute')",
    [dogwalkerId, date, time, duration, excludeId || null]
  );
  return result.rows;
}

router.post('/', async (req, res, next) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: parsed.error.issues[0].message });
  if (req.user.tipo !== 'tutor') return res.status(403).json({ ok: false, message: 'Apenas tutores podem solicitar passeios' });

  const data = parsed.data;
  const todayParts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const todayValues = Object.fromEntries(todayParts.map((part) => [part.type, part.value]));
  const today = todayValues.year + '-' + todayValues.month + '-' + todayValues.day;
  const timeParts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const timeValues = Object.fromEntries(timeParts.map((part) => [part.type, part.value]));
  const currentTime = timeValues.hour + ':' + timeValues.minute;
  if (data.data < today || (data.data === today && data.horaInicio <= currentTime)) {
    return res.status(400).json({ ok: false, message: 'Escolha uma data e um horário futuros' });
  }
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    // Serializa reservas do mesmo profissional para evitar duas confirmações exclusivas simultâneas.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [data.dogwalkerId]);

    const dog = await client.query(
      'SELECT id FROM caes WHERE id=$1 AND tutor_id=$2',
      [data.caoId, req.user.id]
    );
    if (!dog.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ ok: false, message: 'Cão não encontrado para este tutor' });
    }

    const walker = await client.query(
      "SELECT u.id,d.preco_base FROM usuarios u JOIN dogwalkers d ON d.usuario_id=u.id WHERE u.id=$1 AND u.tipo='dogwalker' AND lower(trim(u.cidade))=lower(trim($2))",
      [data.dogwalkerId, req.user.cidade]
    );
    if (!walker.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ ok: false, message: 'DogWalker não encontrado na sua cidade' });
    }

    if (!(await availabilityFor(client, data.dogwalkerId, data.data))) {
      await client.query('ROLLBACK');
      return res.status(409).json({ ok: false, message: 'O DogWalker não está disponível nesse dia da semana' });
    }

    const conflicts = await overlappingWalks(client, data.dogwalkerId, data.data, data.horaInicio, data.duracao, null);
    if (conflicts.length && (data.exclusividade || conflicts.some((walk) => walk.exclusividade))) {
      await client.query('ROLLBACK');
      return res.status(409).json({ ok: false, message: 'O horário conflita com um passeio exclusivo já confirmado' });
    }

    const base = Number(walker.rows[0].preco_base);
    const value = Number((base * data.duracao / 30 + (data.exclusividade ? EXCLUSIVE_FEE : 0)).toFixed(2));
    const created = await client.query(
      "INSERT INTO passeios(tutor_id,dogwalker_id,cao_id,data_passeio,hora_inicio,duracao_minutos,local_encontro,exclusividade,valor) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id,tutor_id AS \"tutorId\",dogwalker_id AS \"dogwalkerId\",cao_id AS \"caoId\",data_passeio AS data,hora_inicio AS \"horaInicio\",duracao_minutos AS duracao,local_encontro AS local,status,exclusividade,valor",
      [req.user.id, data.dogwalkerId, data.caoId, data.data, data.horaInicio, data.duracao, data.local, data.exclusividade, value]
    );
    await client.query('COMMIT');
    res.status(201).json({ ok: true, data: created.rows[0] });
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK'); } catch {} }
    next(error);
  } finally {
    if (client) client.release();
  }
});

router.get('/history', async (req, res, next) => {
  try {
    const column = req.user.tipo === 'tutor' ? 'p.tutor_id' : 'p.dogwalker_id';
    const result = await pool.query(
      'SELECT p.id,p.tutor_id AS "tutorId",p.dogwalker_id AS "dogwalkerId",p.cao_id AS "caoId",c.nome AS "caoNome",c.porte AS "caoPorte",c.nivel_energia AS "caoEnergia",c.restricoes AS "caoRestricoes",tu.nome AS "tutorNome",u.nome AS "dogwalkerNome",to_char(p.data_passeio,\'YYYY-MM-DD\') AS data,to_char(p.hora_inicio,\'HH24:MI\') AS "horaInicio",p.duracao_minutos AS duracao,p.local_encontro AS local,p.status,p.exclusividade,p.valor,(SELECT json_build_object(\'nota\',a.nota,\'comentario\',a.comentario) FROM avaliacoes a WHERE a.passeio_id=p.id AND a.autor_id=p.tutor_id) AS "avaliacaoTutor",(SELECT json_build_object(\'nota\',a.nota,\'comentario\',a.comentario) FROM avaliacoes a WHERE a.passeio_id=p.id AND a.autor_id=p.dogwalker_id) AS "avaliacaoDogwalker" FROM passeios p JOIN caes c ON c.id=p.cao_id JOIN usuarios u ON u.id=p.dogwalker_id JOIN usuarios tu ON tu.id=p.tutor_id WHERE ' + column + "=$1 AND p.status <> 'cancelado' ORDER BY p.data_passeio DESC,p.hora_inicio DESC",
      [req.user.id]
    );
    res.json({ ok: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/pending', async (req, res, next) => {
  try {
    if (req.user.tipo !== 'dogwalker') return res.status(403).json({ ok: false, message: 'Apenas DogWalkers' });
    const result = await pool.query(
      'SELECT p.id,p.tutor_id AS "tutorId",p.dogwalker_id AS "dogwalkerId",u.nome AS "tutorNome",c.nome AS "caoNome",c.porte AS "caoPorte",to_char(p.data_passeio,\'YYYY-MM-DD\') AS data,to_char(p.hora_inicio,\'HH24:MI\') AS "horaInicio",p.duracao_minutos AS duracao,p.local_encontro AS local,p.valor,p.exclusividade,c.nivel_energia AS "caoEnergia",c.restricoes AS "caoRestricoes" FROM passeios p JOIN usuarios u ON u.id=p.tutor_id JOIN caes c ON c.id=p.cao_id WHERE p.dogwalker_id=$1 AND p.status=\'pendente\' ORDER BY p.data_passeio,p.hora_inicio',
      [req.user.id]
    );
    res.json({ ok: true, data: result.rows });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/respond', async (req, res, next) => {
  if (req.user.tipo !== 'dogwalker') return res.status(403).json({ ok: false, message: 'Apenas DogWalkers podem responder' });
  const decision = req.body?.decision;
  if (!['accept', 'reject'].includes(decision)) return res.status(400).json({ ok: false, message: 'decision deve ser accept ou reject' });

  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [req.user.id]);
    const pending = await client.query(
      "SELECT id,data_passeio AS data,hora_inicio AS hora,duracao_minutos AS duracao,exclusividade FROM passeios WHERE id=$1 AND dogwalker_id=$2 AND status='pendente' FOR UPDATE",
      [req.params.id, req.user.id]
    );
    if (!pending.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ ok: false, message: 'Solicitação não encontrada ou já respondida' });
    }

    const walk = pending.rows[0];
    if (decision === 'accept') {
      if (!(await availabilityFor(client, req.user.id, walk.data.toISOString ? walk.data.toISOString().slice(0, 10) : String(walk.data).slice(0, 10)))) {
        await client.query('ROLLBACK');
        return res.status(409).json({ ok: false, message: 'Sua disponibilidade para esse dia não está mais ativa' });
      }
      const date = walk.data.toISOString ? walk.data.toISOString().slice(0, 10) : String(walk.data).slice(0, 10);
      const time = String(walk.hora).slice(0, 5);
      const conflicts = await overlappingWalks(client, req.user.id, date, time, walk.duracao, walk.id);
      if (conflicts.length && (walk.exclusividade || conflicts.some((item) => item.exclusividade))) {
        await client.query('ROLLBACK');
        return res.status(409).json({ ok: false, message: 'Não é possível aceitar: o horário conflita com um passeio exclusivo confirmado' });
      }
    }

    const status = decision === 'accept' ? 'aceito' : 'recusado';
    const updated = await client.query('UPDATE passeios SET status=$1 WHERE id=$2 AND dogwalker_id=$3 RETURNING id,status', [status, req.params.id, req.user.id]);
    await client.query('COMMIT');
    res.json({ ok: true, data: updated.rows[0] });
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK'); } catch {} }
    next(error);
  } finally {
    if (client) client.release();
  }
});

async function transition(req, res, next, from, to, role) {
  try {
    if (role && req.user.tipo !== role) return res.status(403).json({ ok: false, message: 'Perfil sem permissão' });
    const owner = req.user.tipo === 'tutor' ? 'tutor_id' : 'dogwalker_id';
    const condition = Array.isArray(from) ? 'status = ANY($4::varchar[])' : 'status = $4';
    const result = await pool.query(
      'UPDATE passeios SET status=$1 WHERE id=$2 AND ' + owner + '=$3 AND ' + condition + ' RETURNING id,status',
      [to, req.params.id, req.user.id, from]
    );
    if (!result.rowCount) return res.status(409).json({ ok: false, message: 'Passeio não encontrado ou transição inválida' });
    res.json({ ok: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
}
router.put('/:id/start', (req, res, next) => transition(req, res, next, 'aceito', 'em_andamento', 'dogwalker'));
router.put('/:id/finish', (req, res, next) => transition(req, res, next, 'em_andamento', 'realizado', 'dogwalker'));
router.put('/:id/cancel', (req, res, next) => transition(req, res, next, ['pendente', 'aceito'], 'cancelado', null));

router.post('/:id/review', async (req, res, next) => {
  const parsed = z.object({ nota: z.coerce.number().int().min(1).max(5), comentario: z.string().max(2000).optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: 'Nota deve ser de 1 a 5' });
  try {
    const walk = await pool.query("SELECT * FROM passeios WHERE id=$1 AND status='realizado' AND (tutor_id=$2 OR dogwalker_id=$2)", [req.params.id, req.user.id]);
    if (!walk.rowCount) return res.status(404).json({ ok: false, message: 'Passeio concluído não encontrado' });
    const item = walk.rows[0];
    const recipient = req.user.id === item.tutor_id ? item.dogwalker_id : item.tutor_id;
    const result = await pool.query(
      'INSERT INTO avaliacoes(passeio_id,autor_id,destinatario_id,nota,comentario) VALUES($1,$2,$3,$4,$5) RETURNING id,nota,comentario',
      [item.id, req.user.id, recipient, parsed.data.nota, parsed.data.comentario || null]
    );
    res.status(201).json({ ok: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ ok: false, message: 'Este passeio já foi avaliado por você' });
    next(error);
  }
});

module.exports = router;
