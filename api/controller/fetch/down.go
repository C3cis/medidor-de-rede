package fetch

import (
	"strconv"

	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/carga"
)

const (
	downPadrao = 1_000_000
	downMaximo = 50 * 1024 * 1024
)

func Down(c *gin.Context) {
	total, err := strconv.ParseInt(c.DefaultQuery("bytes", strconv.Itoa(downPadrao)), 10, 64)
	if err != nil || total <= 0 {
		c.AbortWithStatusJSON(400, gin.H{"message": "Parâmetro 'bytes' inválido"})

		return
	}

	total = min(total, downMaximo)

	c.DataFromReader(200, total, "application/octet-stream", carga.Aleatoria(total), map[string]string{
		"Content-Encoding": "identity",
	})
}
