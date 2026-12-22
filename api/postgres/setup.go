package postgres

import (
	"context"
	_ "embed"
	"log"
	"time"
)

//go:embed schema.sql
var schema string

func Setup() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	_, err := Speed.Exec(ctx, schema)
	if err != nil {
		log.Println("Error applying postgres schema:", err.Error())
	}
}
