package util

import (
	"errors"
	"log"

	"github.com/getsentry/sentry-go"
	sentrygin "github.com/getsentry/sentry-go/gin"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func Sentry(c *gin.Context, err error) {
	if err == nil || errors.Is(err, pgx.ErrNoRows) {
		return
	}

	log.Println(err)

	hub := sentrygin.GetHubFromContext(c)

	if hub != nil {
		hub.CaptureException(err)

		return
	}

	sentry.CaptureException(err)
}
