package fetch

import (
	"errors"

	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/teste"
	"github.com/C3cis/medidor-de-rede/api/util"
)

func Teste(c *gin.Context) {
	ctx := c.Request.Context()

	t, err := teste.FindById(ctx, c.Query("id"))
	if errors.Is(err, teste.ErrNaoEncontrado) {
		c.AbortWithStatusJSON(404, gin.H{"message": err.Error()})

		return
	}

	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao buscar o teste"})

		return
	}

	c.JSON(200, t)
}
