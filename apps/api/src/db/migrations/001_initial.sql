CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  telefone VARCHAR(20),
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('tutor','dogwalker')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE tutores (
  usuario_id UUID PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE
);
CREATE TABLE dogwalkers (
  usuario_id UUID PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  area_atuacao VARCHAR(200),
  experiencia TEXT,
  documento_verificado BOOLEAN NOT NULL DEFAULT FALSE,
  nota_media NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (nota_media BETWEEN 0 AND 5),
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7)
);
CREATE TABLE caes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID NOT NULL REFERENCES tutores(usuario_id) ON DELETE CASCADE,
  nome VARCHAR(80) NOT NULL,
  raca VARCHAR(80),
  porte VARCHAR(20) NOT NULL CHECK (porte IN ('pequeno','medio','grande')),
  idade SMALLINT CHECK (idade BETWEEN 0 AND 30),
  nivel_energia VARCHAR(20) CHECK (nivel_energia IN ('baixo','medio','alto')),
  restricoes TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE disponibilidades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dogwalker_id UUID NOT NULL REFERENCES dogwalkers(usuario_id) ON DELETE CASCADE,
  dia_semana VARCHAR(15) NOT NULL CHECK (dia_semana IN ('segunda','terca','quarta','quinta','sexta','sabado','domingo')),
  hora_inicio TIME NOT NULL,
  hora_fim TIME NOT NULL,
  CHECK (hora_fim > hora_inicio),
  UNIQUE (dogwalker_id,dia_semana,hora_inicio)
);
CREATE TABLE passeios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID NOT NULL REFERENCES tutores(usuario_id),
  dogwalker_id UUID NOT NULL REFERENCES dogwalkers(usuario_id),
  cao_id UUID NOT NULL REFERENCES caes(id),
  data_passeio DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  duracao_minutos SMALLINT NOT NULL CHECK (duracao_minutos > 0),
  local_encontro VARCHAR(300) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','aceito','em_andamento','realizado','recusado','cancelado')),
  exclusividade BOOLEAN NOT NULL DEFAULT FALSE,
  valor NUMERIC(8,2) CHECK (valor >= 0),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passeio_id UUID NOT NULL REFERENCES passeios(id) ON DELETE CASCADE,
  autor_id UUID NOT NULL REFERENCES usuarios(id),
  destinatario_id UUID NOT NULL REFERENCES usuarios(id),
  nota SMALLINT NOT NULL CHECK (nota BETWEEN 1 AND 5),
  comentario TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (passeio_id,autor_id),
  CHECK (autor_id <> destinatario_id)
);
CREATE INDEX idx_dogwalkers_localizacao ON dogwalkers(latitude,longitude);
CREATE INDEX idx_passeios_tutor ON passeios(tutor_id,data_passeio DESC);
CREATE INDEX idx_passeios_dogwalker ON passeios(dogwalker_id,data_passeio DESC);
CREATE INDEX idx_passeios_pendentes ON passeios(dogwalker_id) WHERE status='pendente';
CREATE INDEX idx_avaliacoes_destinatario ON avaliacoes(destinatario_id);
CREATE INDEX idx_disponibilidades_dw ON disponibilidades(dogwalker_id,dia_semana);

CREATE OR REPLACE FUNCTION set_atualizado_em() RETURNS TRIGGER AS $$
BEGIN NEW.atualizado_em = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_usuarios_atualizado_em BEFORE UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_passeios_atualizado_em BEFORE UPDATE ON passeios
FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();

CREATE OR REPLACE FUNCTION atualizar_nota_dogwalker() RETURNS TRIGGER AS $$
BEGIN
  UPDATE dogwalkers SET nota_media = (
    SELECT COALESCE(ROUND(AVG(nota)::numeric,2),0) FROM avaliacoes
    WHERE destinatario_id = NEW.destinatario_id
  ) WHERE usuario_id = NEW.destinatario_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_nota_dogwalker AFTER INSERT ON avaliacoes
FOR EACH ROW EXECUTE FUNCTION atualizar_nota_dogwalker();
