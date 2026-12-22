package fetch

import (
	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/rede"
	"github.com/C3cis/medidor-de-rede/api/relatorio"
	"github.com/C3cis/medidor-de-rede/api/util"
)

const limiteRecentes = 50

func Relatorio(c *gin.Context) {
	ctx := c.Request.Context()

	ip, err := rede.Ip(c.ClientIP())
	if err != nil {
		c.AbortWithStatusJSON(400, gin.H{"message": err.Error()})

		return
	}

	f := relatorio.Filtro{Ip: ip}

	resumo, err := relatorio.FindResumo(ctx, f)
	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao gerar o relatório"})

		return
	}

	porRede, err := relatorio.FindPorRede(ctx, f)
	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao gerar o relatório"})

		return
	}

	porDia, err := relatorio.FindPorDia(ctx, f)
	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao gerar o relatório"})

		return
	}

	porHora, err := relatorio.FindPorHora(ctx, f)
	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao gerar o relatório"})

		return
	}

	recentes, err := relatorio.FindRecentes(ctx, f, limiteRecentes)
	if err != nil {
		util.Sentry(c, err)

		c.AbortWithStatusJSON(500, gin.H{"message": "Erro ao gerar o relatório"})

		return
	}

	c.JSON(200, relatorio.Page{
		Ip:       ip.String(),
		Resumo:   resumo,
		PorRede:  porRede,
		PorDia:   porDia,
		PorHora:  porHora,
		Recentes: recentes,
	})
}
