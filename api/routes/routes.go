package routes

import (
	"github.com/gin-gonic/gin"

	"github.com/C3cis/medidor-de-rede/api/controller/fetch"
	"github.com/C3cis/medidor-de-rede/api/controller/insert"
	"github.com/C3cis/medidor-de-rede/api/controller/update"
	"github.com/C3cis/medidor-de-rede/api/middleware"
)

func RegisterRoutes(server *gin.Engine) {
	server.GET("/healthcheck", fetch.HealthCheck)

	server.Use(middleware.CrossOrigin())

	server.NoRoute(func(c *gin.Context) {
		c.AbortWithStatusJSON(404, gin.H{
			"message": "Rota não encontrada",
		})
	})

	// ** Medição
	speed := server.Group("/speed", middleware.NoStore)
	speed.GET("/ping", fetch.Ping)
	speed.GET("/down", fetch.Down)
	speed.POST("/up", insert.Up)
	speed.GET("/context", fetch.Contexto)
	speed.GET("/diagnostics", fetch.Diagnostico)

	// ** Teste
	server.GET("/teste", fetch.Teste)
	server.POST("/teste", insert.Teste)
	server.PUT("/teste", update.Teste)

	// ** Relatório
	server.GET("/relatorio", fetch.Relatorio)
}
