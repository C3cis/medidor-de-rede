package update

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

	var body struct {
		teste.Resultado

		Id string `binding:"required" json:"id"`
	}

	err = c.ShouldBindJSON(&body)
	if err != nil {
		c.AbortWithStatusJSON(400, gin.H{"message": "Dados inválidos"})

		return
	}

	err = teste.Concluir(ctx, body.Id, ip, body.Resultado)
	if errors.Is(err, teste.ErrNaoEncontrado) || errors.Is(err, teste.ErrJaConcluido) ||
		errors.Is(err, teste.ErrResultadoGrande) {
		c.AbortWithStatusJSON(400, gin.H{"message": err.Error()})

		return
	}

	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao salvar o teste"})

		return
	}

	c.JSON(200, gin.H{"message": "Teste salvo"})
}
