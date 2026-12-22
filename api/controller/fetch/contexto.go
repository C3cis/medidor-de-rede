package fetch

import (
	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/rede"
)

type contextoRes struct {
	Ip       string `json:"ip"`
	Network  string `json:"network"`
	Provider string `json:"provider"`
	City     string `json:"city"`
}

func Contexto(c *gin.Context) {
	ctx := c.Request.Context()

	ip, err := rede.Ip(c.ClientIP())
	if err != nil {
		c.AbortWithStatusJSON(400, gin.H{"message": err.Error()})

		return
	}

	c.JSON(200, contextoRes{
		Ip:       ip.String(),
		Network:  rede.Classificar(ip),
		Provider: rede.Provedor(ctx, ip),
	})
}
