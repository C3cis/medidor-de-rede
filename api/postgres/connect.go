//nolint:gochecknoglobals
package postgres

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/C3cis/medidor-de-rede/api/env"
)

var Speed *pgxpool.Pool

func Connect() {
	if env.C.PostgresUrl == "" {
		panic("POSTGRES_URL não definida")
	}

	config, err := pgxpool.ParseConfig(env.C.PostgresUrl)
	if err != nil {
		panic(err)
	}

	config.ConnConfig.RuntimeParams["search_path"] = "speed"

	Speed, err = pgxpool.NewWithConfig(context.Background(), config)
	if err != nil {
		panic(err)
	}
}
