-- Compatibilidade com bancos que ja executaram a migracao inicial anterior.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS cidade VARCHAR(120);
UPDATE usuarios SET cidade='Nao informada' WHERE cidade IS NULL;
ALTER TABLE usuarios ALTER COLUMN cidade SET NOT NULL;

ALTER TABLE dogwalkers ADD COLUMN IF NOT EXISTS preco_base NUMERIC(8,2) NOT NULL DEFAULT 30;
ALTER TABLE disponibilidades ADD COLUMN IF NOT EXISTS disponivel BOOLEAN NOT NULL DEFAULT TRUE;

-- A nova tela trabalha com um estado por dia, sem faixas de horario.
DELETE FROM disponibilidades a USING disponibilidades b
WHERE a.dogwalker_id=b.dogwalker_id AND a.dia_semana=b.dia_semana AND a.id>b.id;
CREATE UNIQUE INDEX IF NOT EXISTS uq_disponibilidade_dia ON disponibilidades(dogwalker_id,dia_semana);
CREATE INDEX IF NOT EXISTS idx_usuarios_cidade_tipo ON usuarios(cidade,tipo);
