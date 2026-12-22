package relatorio

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"

	"github.com/C3cis/medidor-de-rede/api/postgres"
)

// findGrupos recebe só expressões fixas deste pacote, nunca texto da requisição.
func findGrupos(ctx context.Context, f Filtro, chave string) ([]Grupo, error) {
	linhas, err := postgres.Speed.Query(ctx, `
		SELECT `+chave+` AS chave, `+colunasMedias+`
		FROM teste
		WHERE `+filtroSql+`
		GROUP BY 1
		ORDER BY 1`, f.args()...)
	if err != nil {
		return nil, fmt.Errorf("erro ao agrupar o relatório: %w", err)
	}

	grupos, err := pgx.CollectRows(linhas, func(l pgx.CollectableRow) (Grupo, error) {
		var g Grupo

		err := l.Scan(&g.Chave, &g.Total, &g.DownloadMbps, &g.UploadMbps, &g.LatenciaMs, &g.JitterMs,
			&g.PerdaPct)

		return g, err
	})
	if err != nil {
		return nil, fmt.Errorf("erro ao ler o relatório agrupado: %w", err)
	}

	if grupos == nil {
		grupos = []Grupo{}
	}

	return grupos, nil
}
