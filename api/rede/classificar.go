package rede

import "net/netip"

const (
	Interna = "interna"
	Externa = "externa"
)

func Classificar(ip netip.Addr) string {
	if contem(faixasCbpf, ip) {
		return Interna
	}

	return Externa
}
