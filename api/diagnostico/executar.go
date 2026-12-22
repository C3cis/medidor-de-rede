package diagnostico

import (
	"context"
	"errors"
	"net/netip"
	"sync"
	"time"

	"github.com/C3cis/medidor-de-rede/api/env"
)

const prazoDiagnostico = 12 * time.Second

func Executar(ctx context.Context, ip netip.Addr) (Resultado, error) {
	ctx, cancel := context.WithTimeout(ctx, prazoDiagnostico)
	defer cancel()

	if !disponivel("ping") && !env.C.Production {
		return simulado(), nil
	}

	r := Resultado{Route: []Salto{}}

	var (
		wg                  sync.WaitGroup
		erroPerda, erroRota error
	)

	if disponivel("ping") {
		wg.Go(func() { r.LossPct, erroPerda = Perda(ctx, ip) })
	}

	if disponivel("mtr") {
		wg.Go(func() { r.Route, erroRota = Rota(ctx, ip) })
	}

	if disponivel("tracepath") {
		wg.Go(func() { r.Mtu = Mtu(ctx, ip) })
	}

	wg.Wait()

	return r, errors.Join(erroPerda, erroRota)
}
