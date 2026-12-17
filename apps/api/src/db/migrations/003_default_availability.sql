-- Garante dias úteis disponíveis também para contas já existentes antes desta regra.
INSERT INTO disponibilidades(dogwalker_id,dia_semana,disponivel)
SELECT d.usuario_id, dias.dia, dias.dia NOT IN ('sabado','domingo')
FROM dogwalkers d
CROSS JOIN (VALUES ('segunda'),('terca'),('quarta'),('quinta'),('sexta'),('sabado'),('domingo')) AS dias(dia)
ON CONFLICT(dogwalker_id,dia_semana) DO NOTHING;
