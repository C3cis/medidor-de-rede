package insert

import (
	"errors"

	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/rede"
	"github.com/C3cis/medidor-de-rede/api/teste"
	"github.com/C3cis/medidor-de-rede/api/util"
)

func Teste(c *gin.Context) {
	ctx := c.Request.Context()

	ip, err := rede.Ip(c.ClientIP())
	if err != nil {
		c.AbortWithStatusJSON(400, gin.H{"message": err.Error()})

		return
	}

	id, err := teste.Iniciar(ctx, teste.Inicio{
		Ip:       ip,
		Rede:     rede.Classificar(ip),
		Provedor: rede.Provedor(ctx, ip),
		Agente:   c.Request.UserAgent(),
	})

	if aguarde, ok := errors.AsType[teste.AguardeError](err); ok {
		c.AbortWithStatusJSON(429, gin.H{"message": aguarde.Error(), "segundos": aguarde.Segundos})

		return
	}

	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao iniciar o teste"})

		return
	}

	c.JSON(200, gin.H{"id": id})
}
