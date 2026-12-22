package diagnostico

import (
	"context"
	"fmt"
	"net/netip"
	"os/exec"
	"regexp"
	"strconv"
)

var padraoPerda = regexp.MustCompile(`([\d.]+)% packet loss`)

// Perda devolve nil quando nenhum pacote volta: o mais provável é ICMP bloqueado no cliente,
// não 100% de perda real.
func Perda(ctx context.Context, ip netip.Addr) (*float64, error) {
	//nolint:gosec
	saida, _ := exec.CommandContext(ctx, "ping", "-n", "-q", "-c", "10", "-i", "0.2", "-W", "1", ip.String()).
		Output()

	m := padraoPerda.FindSubmatch(saida)
	if m == nil {
		return nil, fmt.Errorf("erro ao ler a saída do ping: %q", saida)
	}

	perda, err := strconv.ParseFloat(string(m[1]), 64)
	if err != nil {
		return nil, fmt.Errorf("erro ao converter a perda do ping: %w", err)
	}

	if perda >= 100 {
		return nil, nil //nolint:nilnil
	}

	return &perda, nil
}
