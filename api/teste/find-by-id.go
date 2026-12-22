package teste

import (
	"context"
	"errors"
	"fmt"

	"github.com/C3cis/medidor-de-rede/api/postgres"
)

func FindById(ctx context.Context, id string) (postgres.Teste, error) {
	if !postgres.IdValido(id) {
		return postgres.Teste{}, ErrNaoEncontrado
	}

	var t postgres.Teste

	err := postgres.Speed.QueryRow(ctx, `
		SELECT id::text, iniciado_em, concluido_em, resultado
		FROM teste
		WHERE id = $1::uuid AND concluido_em IS NOT NULL`, id,
	).Scan(&t.Id, &t.IniciadoEm, &t.ConcluidoEm, &t.Resultado)
	if errors.Is(err, postgres.ErrNaoEncontrado) {
		return postgres.Teste{}, ErrNaoEncontrado
	}

	if err != nil {
		return postgres.Teste{}, fmt.Errorf("erro ao buscar teste: %w", err)
	}

	return t, nil
}
