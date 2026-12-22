package relatorio

import (
	"context"
	"fmt"

	"github.com/C3cis/medidor-de-rede/api/postgres"
)

func FindResumo(ctx context.Context, f Filtro) (Resumo, error) {
	var r Resumo

	err := postgres.Speed.QueryRow(ctx, `
		SELECT `+colunasMedias+`,
			percentile_cont(0.5) WITHIN GROUP (ORDER BY download_mbps),
			count(*) FILTER (WHERE qualidade = 'boa')::int,
			count(*) FILTER (WHERE qualidade = 'regular')::int,
			count(*) FILTER (WHERE qualidade = 'ruim')::int
		FROM teste
		WHERE `+filtroSql, f.args()...,
	).Scan(&r.Total, &r.DownloadMbps, &r.UploadMbps, &r.LatenciaMs, &r.JitterMs, &r.PerdaPct,
		&r.DownloadMediana, &r.Boa, &r.Regular, &r.Ruim)
	if err != nil {
		return Resumo{}, fmt.Errorf("erro ao calcular o resumo do relatório: %w", err)
	}

	return r, nil
}
