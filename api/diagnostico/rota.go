package diagnostico

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"net/netip"
	"os/exec"
)

type mtrSaida struct {
	Report struct {
		Hubs []struct {
			Host string  `json:"host"`
			Avg  float64 `json:"Avg"` //nolint:tagliatelle
		} `json:"hubs"`
	} `json:"report"`
}

func Rota(ctx context.Context, ip netip.Addr) ([]Salto, error) {
	//nolint:gosec
	saida, err := exec.CommandContext(ctx, "mtr", "--json", "-n", "-c", "3", "-m", "20", ip.String()).Output()
	if err != nil {
		return []Salto{}, fmt.Errorf("erro ao executar o mtr: %w", err)
	}

	var mtr mtrSaida

	err = json.Unmarshal(saida, &mtr)
	if err != nil {
		return []Salto{}, fmt.Errorf("erro ao ler a saída do mtr: %w", err)
	}

	saltos := make([]Salto, 0, len(mtr.Report.Hubs))

	for i, h := range mtr.Report.Hubs {
		saltos = append(saltos, Salto{Hop: i + 1, Host: h.Host, Ms: math.Round(h.Avg*10) / 10})
	}

	return saltos, nil
}
