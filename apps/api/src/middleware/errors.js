function notFound(req, res) {
  res.status(404).json({ ok: false, message: 'Rota não encontrada' });
}
function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  if (err.code === '23505') return res.status(409).json({ ok: false, message: 'Registro já cadastrado' });
  if (err.code === '23503') return res.status(400).json({ ok: false, message: 'Referência inválida' });
  res.status(err.status || 500).json({
    ok: false,
    message: err.status && err.status < 500 ? err.message : 'Erro interno do servidor',
  });
}
module.exports = { notFound, errorHandler };
