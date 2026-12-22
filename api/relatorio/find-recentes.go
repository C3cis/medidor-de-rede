package relatorio

import (
	"context"
	"fmt"
	"strconv"

	"github.com/jackc/pgx/v5"

	"github.com/C3cis/medidor-de-rede/api/postgres"
)

func FindRecentes(ctx context.Context, f Filtro, limite int) ([]Recente, error) {
	linhas, err := postgres.Speed.Query(ctx, `
		SELECT id::text, concluido_em, rede, COALESCE(provedor, ''), COALESCE(conexao, ''),
			download_mbps, upload_mbps, latencia_ociosa_ms, jitter_ociosa_ms, perda_pct, qualidade
		FROM teste
		WHERE `+filtroSql+`
		ORDER BY concluido_em DESC
		LIMIT `+strconv.Itoa(limite), f.args()...)
	if err != nil {
		return nil, fmt.Errorf("erro ao buscar os testes recentes: %w", err)
	}

	recentes, err := pgx.CollectRows(linhas, func(l pgx.CollectableRow) (Recente, error) {
		var r Recente

		err := l.Scan(&r.Id, &r.ConcluidoEm, &r.Rede, &r.Provedor, &r.Conexao, &r.DownloadMbps,
			&r.UploadMbps, &r.LatenciaMs, &r.JitterMs, &r.PerdaPct, &r.Qualidade)

		return r, err
	})
	if err != nil {
		return nil, fmt.Errorf("erro ao ler os testes recentes: %w", err)
	}

	if recentes == nil {
		recentes = []Recente{}
	}

	return recentes, nil
}
