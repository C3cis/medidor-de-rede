package diagnostico

import (
	"context"
	"net/netip"
	"os/exec"
	"regexp"
	"strconv"
)

var padraoMtu = regexp.MustCompile(`pmtu (\d+)`)

// Mtu lê a saída mesmo quando o tracepath é interrompido pelo prazo: o pmtu já aparece nos
// primeiros saltos.
func Mtu(ctx context.Context, ip netip.Addr) *int {
	//nolint:gosec
	saida, _ := exec.CommandContext(ctx, "tracepath", "-n", "-m", "20", ip.String()).Output()

	todos := padraoMtu.FindAllSubmatch(saida, -1)
	if len(todos) == 0 {
		return nil
	}

	mtu, err := strconv.Atoi(string(todos[len(todos)-1][1]))
	if err != nil {
		return nil
	}

	return &mtu
}
