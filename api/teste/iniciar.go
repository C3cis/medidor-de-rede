package teste

import (
	"context"
	"errors"
	"fmt"
	"math"
	"net/netip"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/C3cis/medidor-de-rede/api/postgres"
)

const Intervalo = 30 * time.Second

type Inicio struct {
	Ip       netip.Addr
	Rede     string
	Provedor string
	Agente   string
}

// Iniciar guarda o intervalo mínimo entre testes no banco, e não em memória, porque a
// aplicação roda em mais de um nó.
func Iniciar(ctx context.Context, i Inicio) (string, error) {
	var ultimo time.Time

	err := postgres.Speed.QueryRow(ctx, `
		SELECT iniciado_em FROM teste
		WHERE ip = $1 AND iniciado_em > now() - make_interval(secs => $2)
		ORDER BY iniciado_em DESC LIMIT 1`, i.Ip.String(), Intervalo.Seconds(),
	).Scan(&ultimo)
	if err == nil {
		falta := Intervalo - time.Since(ultimo)

		return "", AguardeError{Segundos: int(math.Ceil(falta.Seconds()))}
	}

	if !errors.Is(err, pgx.ErrNoRows) {
		return "", fmt.Errorf("erro ao buscar o último teste: %w", err)
	}

	var id string

	err = postgres.Speed.QueryRow(ctx, `
		INSERT INTO teste (ip, rede, provedor, user_agent)
		VALUES ($1, $2, NULLIF($3, ''), NULLIF(left($4, 512), ''))
		RETURNING id::text`, i.Ip.String(), i.Rede, i.Provedor, i.Agente,
	).Scan(&id)
	if err != nil {
		return "", fmt.Errorf("erro ao criar teste: %w", err)
	}

	return id, nil
}
