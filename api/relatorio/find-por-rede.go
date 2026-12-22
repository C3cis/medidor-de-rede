package relatorio

import "context"

func FindPorRede(ctx context.Context, f Filtro) ([]Grupo, error) {
	return findGrupos(ctx, f, `rede`)
}
