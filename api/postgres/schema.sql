CREATE SCHEMA IF NOT EXISTS speed;

CREATE TABLE IF NOT EXISTS speed.teste (
    id                    uuid              PRIMARY KEY DEFAULT gen_random_uuid(),
    ip                    inet              NOT NULL,
    rede                  varchar(16)       NOT NULL,
    provedor              varchar(255),
    cidade                varchar(120),
    user_agent            varchar(512),
    conexao               varchar(16),
    download_mbps         double precision,
    upload_mbps           double precision,
    latencia_ociosa_ms    double precision,
    latencia_download_ms  double precision,
    latencia_upload_ms    double precision,
    jitter_ociosa_ms      double precision,
    jitter_download_ms    double precision,
    jitter_upload_ms      double precision,
    perda_pct             double precision,
    qualidade             varchar(8),
    nota_carga            char(1),
    resultado             jsonb,
    iniciado_em           timestamptz       NOT NULL DEFAULT now(),
    concluido_em          timestamptz,
    CONSTRAINT teste_rede_ck       CHECK (rede IN ('interna', 'externa')),
    CONSTRAINT teste_conexao_ck    CHECK (conexao IS NULL OR conexao IN ('cabo', 'wifi', 'desconhecido')),
    CONSTRAINT teste_qualidade_ck  CHECK (qualidade IS NULL OR qualidade IN ('boa', 'regular', 'ruim')),
    CONSTRAINT teste_nota_carga_ck CHECK (nota_carga IS NULL OR nota_carga IN ('A', 'B', 'C', 'D', 'F')),
    CONSTRAINT teste_perda_ck      CHECK (perda_pct IS NULL OR perda_pct BETWEEN 0 AND 100),
    CONSTRAINT teste_concluido_ck  CHECK ((concluido_em IS NULL) = (qualidade IS NULL))
);

CREATE INDEX IF NOT EXISTS teste_iniciado_em_idx  ON speed.teste (iniciado_em DESC);
CREATE INDEX IF NOT EXISTS teste_ip_idx           ON speed.teste (ip, iniciado_em DESC);
CREATE INDEX IF NOT EXISTS teste_concluido_em_idx ON speed.teste (concluido_em DESC) WHERE concluido_em IS NOT NULL;
