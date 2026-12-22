package insert

import (
	"errors"
	"io"
	"net/http"

	"github.com/gin-gonic/gin"
)

const upMaximo = 64 * 1024 * 1024

func Up(c *gin.Context) {
	n, err := io.Copy(io.Discard, http.MaxBytesReader(c.Writer, c.Request.Body, upMaximo))

	if _, ok := errors.AsType[*http.MaxBytesError](err); ok {
		c.AbortWithStatusJSON(413, gin.H{"message": "Envio maior que 64 MB"})

		return
	}

	if err != nil {
		c.AbortWithStatusJSON(400, gin.H{"message": "Envio interrompido"})

		return
	}

	c.JSON(200, gin.H{"bytes": n})
}
