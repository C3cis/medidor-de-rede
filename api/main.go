package main

import (
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/getsentry/sentry-go"
	sentrygin "github.com/getsentry/sentry-go/gin"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"github.com/C3cis/medidor-de-rede/api/env"
	"github.com/C3cis/medidor-de-rede/api/nuxt"
	"github.com/C3cis/medidor-de-rede/api/postgres"
	"github.com/C3cis/medidor-de-rede/api/routes"
	"github.com/C3cis/medidor-de-rede/api/util"
)

//nolint:gochecknoglobals
var release = "@"

func main() {
	_ = godotenv.Load("../.env")

	env.Load()

	err := sentry.Init(sentry.ClientOptions{
		Dsn:              env.C.GoSentryDsn,
		Debug:            false,
		DataCollection:   &sentry.DataCollection{},
		AttachStacktrace: true,
		EnableTracing:    true,
		TracesSampleRate: 0,
		Release:          release,
	})
	if err != nil {
		log.Fatalf("sentry.Init: %s", err)
	}

	defer sentry.Flush(2 * time.Second)

	postgres.Connect()
	postgres.Setup()

	gin.DefaultWriter = io.Discard

	server := gin.New()

	server.Use(gin.LoggerWithConfig(gin.LoggerConfig{
		Output: os.Stdout,
		Skip: func(c *gin.Context) bool {
			if c.Request.URL.Path == "/healthcheck" || c.Request.URL.Path == "/speed/ping" {
				return true
			}

			ip := c.ClientIP()

			return ip == "192.0.2.18" || ip == "2001:db8::e"
		},
		Formatter: func(param gin.LogFormatterParams) string {
			return fmt.Sprintf(
				`%s | %3d | %13v | %10s | %15s | %-7s %q`+"\n",
				param.TimeStamp.Format("2006/01/02 - 15:04:05"),
				param.StatusCode,
				param.Latency,
				util.FormatBytes(param.BodySize),
				param.ClientIP,
				param.Method,
				param.Path,
			)
		},
	}))

	server.Use(gin.Recovery())

	server.Use(sentrygin.New(sentrygin.Options{
		Repanic: true,
	}))

	err = server.SetTrustedProxies([]string{
		"127.0.0.1/8",
		"::1/128",
		"172.16.0.0/12",
		"10.0.0.0/8",
		"192.168.0.0/16",
	})
	if err != nil {
		panic("Failed to set trusted proxies: " + err.Error())
	}

	routes.RegisterRoutes(server)

	if !env.C.Caddy {
		go func() {
			panic("Failed to start nuxt proxy: " + nuxt.Run(server).Error())
		}()
	}

	httpServer := &http.Server{
		Addr:              ":8080",
		Handler:           server.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}

	err = httpServer.ListenAndServe()
	if err != nil {
		panic("Failed to start gin: " + err.Error())
	}
}
