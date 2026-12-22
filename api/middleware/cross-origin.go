package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/env"
)

func CrossOrigin() gin.HandlerFunc {
	if !env.C.Production {
		return func(c *gin.Context) {
			c.Next()
		}
	}

	protection := http.NewCrossOriginProtection()

	return func(c *gin.Context) {
		err := protection.Check(c.Request)
		if err != nil {
			c.AbortWithStatusJSON(403, gin.H{"message": "Acesso negado"})

			return
		}

		c.Next()
	}
}
