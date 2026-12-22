package fetch

import (
	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/diagnostico"
	"github.com/C3cis/medidor-de-rede/api/rede"
	"github.com/C3cis/medidor-de-rede/api/util"
)

func Diagnostico(c *gin.Context) {
	ctx := c.Request.Context()

	ip, err := rede.Ip(c.ClientIP())
	if err != nil {
		c.AbortWithStatusJSON(400, gin.H{"message": err.Error()})

		return
	}

	r, err := diagnostico.Executar(ctx, ip)
	if err != nil {
		util.Sentry(c, err)
	}

	c.JSON(200, r)
}
