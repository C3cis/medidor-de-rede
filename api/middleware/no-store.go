package middleware

import "github.com/gin-gonic/gin"

func NoStore(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	c.Next()
}
