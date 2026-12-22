package relatorio

import "context"

func FindPorDia(ctx context.Context, f Filtro) ([]Grupo, error) {
	return findGrupos(ctx, f, `to_char(concluido_em AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD')`)
}
