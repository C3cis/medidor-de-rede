package nuxt

import (
	"log"
	"net"
	"net/http"
	"time"

	"github.com/C3cis/medidor-de-rede/api/env"
)

func Run(api http.Handler) error {
	protocols := new(http.Protocols)
	protocols.SetHTTP1(true)

	server := &http.Server{
		Addr:              net.JoinHostPort(env.C.DevUrl, "3000"),
		Handler:           Handler(api),
		ReadHeaderTimeout: 10 * time.Second,
		Protocols:         protocols,
	}

	if env.C.DevKey == "" || env.C.DevCert == "" {
		log.Printf("Nuxt + Go em http://%s", server.Addr)

		return server.ListenAndServe()
	}

	log.Printf("Nuxt + Go em https://%s", server.Addr)

	return server.ListenAndServeTLS(env.C.DevCert, env.C.DevKey)
}
