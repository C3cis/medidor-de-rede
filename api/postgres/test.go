package postgres

import "context"

func Test(ctx context.Context) error {
	return Speed.Ping(ctx)
}
