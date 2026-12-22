package nuxt

import (
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
)

func Handler(api http.Handler) http.Handler {
	target := &url.URL{Scheme: "http", Host: "localhost:8000"}

	front := &httputil.ReverseProxy{
		Rewrite: func(r *httputil.ProxyRequest) {
			r.SetURL(target)
			r.SetXForwarded()
			r.Out.Host = r.In.Host
		},
	}

	back := http.StripPrefix("/go", api)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/go/") {
			back.ServeHTTP(w, r)

			return
		}

		if r.URL.Path == "/healthcheck" {
			api.ServeHTTP(w, r)

			return
		}

		front.ServeHTTP(w, r)
	})
}
