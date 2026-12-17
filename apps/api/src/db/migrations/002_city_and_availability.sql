-- Compatibilidade com bancos que ja executaram a migracao inicial anterior.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS cidade VARCHAR(120);
UPDATE usuarios SET cidade='Nao informada' WHERE cidade IS NULL;
ALTER TABLE usuarios ALTER COLUMN cidade SET NOT NULL;

ALTER TABLE dogwalkers ADD COLUMN IF NOT EXISTS preco_base NUMERIC(8,2) NOT NULL DEFAULT 30;
ALTER TABLE disponibilidades ADD COLUMN IF NOT EXISTS disponivel BOOLEAN NOT NULL DEFAULT TRUE;

-- Bancos antigos exigiam hora_inicio/hora_fim; agora a disponibilidade e por dia.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='disponibilidades' AND column_name='hora_inicio') THEN
    ALTER TABLE disponibilidades ALTER COLUMN hora_inicio DROP NOT NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='disponibilidades' AND column_name='hora_fim') THEN
    ALTER TABLE disponibilidades ALTER COLUMN hora_fim DROP NOT NULL;
  END IF;
END $$;

DELETE FROM disponibilidades a USING disponibilidades b
WHERE a.dogwalker_id=b.dogwalker_id AND a.dia_semana=b.dia_semana AND a.id>b.id;
CREATE UNIQUE INDEX IF NOT EXISTS uq_disponibilidade_dia ON disponibilidades(dogwalker_id,dia_semana);
CREATE INDEX IF NOT EXISTS idx_usuarios_cidade_tipo ON usuarios(cidade,tipo);

-- Disponibilidade inicial para profissionais existentes: dias úteis ativos.
INSERT INTO disponibilidades(dogwalker_id,dia_semana,disponivel)
SELECT d.usuario_id, dias.dia, dias.dia NOT IN ('sabado','domingo')
FROM dogwalkers d
CROSS JOIN (VALUES ('segunda'),('terca'),('quarta'),('quinta'),('sexta'),('sabado'),('domingo')) AS dias(dia)
ON CONFLICT(dogwalker_id,dia_semana) DO NOTHING;
