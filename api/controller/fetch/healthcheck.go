package fetch

import (
	"context"
	"fmt"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/postgres"
	"github.com/C3cis/medidor-de-rede/api/util"
)

const healthcheckTimeout = 4 * time.Second

func HealthCheck(c *gin.Context) {
	c.Header("Cache-Control", "no-store")

	ctx, cancel := context.WithTimeout(c.Request.Context(), healthcheckTimeout)
	defer cancel()

	err := postgres.Test(ctx)
	if err != nil {
		util.Sentry(c, fmt.Errorf("erro no healthcheck do postgres: %w", err))

		c.AbortWithStatusJSON(500, gin.H{"message": "erro ao conectar com o postgres"})

		return
	}

	c.JSON(200, gin.H{"message": "ok!"})
}
