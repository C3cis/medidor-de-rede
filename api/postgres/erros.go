package postgres

import (
	"regexp"

	"github.com/jackc/pgx/v5"
)

var ErrNaoEncontrado = pgx.ErrNoRows

var padraoId = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

func IdValido(id string) bool {
	return padraoId.MatchString(id)
}
