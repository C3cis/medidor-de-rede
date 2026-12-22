package fetch

import "github.com/gin-gonic/gin"

func Ping(c *gin.Context) {
	c.Status(204)
}
