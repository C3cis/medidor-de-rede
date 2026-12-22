package rede

import (
	"context"
	"net"
	"net/netip"
	"strings"
)

func Provedor(ctx context.Context, ip netip.Addr) string {
	if contem(faixasCbpf, ip) {
		return "CBPF"
	}

	nomes, err := net.DefaultResolver.LookupAddr(ctx, ip.String())
	if err != nil || len(nomes) == 0 {
		return ""
	}

	return dominio(strings.TrimSuffix(nomes[0], "."))
}

func dominio(host string) string {
	partes := strings.Split(host, ".")

	tamanho := 2
	if len(partes) >= 3 && len(partes[len(partes)-1]) == 2 && len(partes[len(partes)-2]) <= 3 {
		tamanho = 3
	}

	if len(partes) <= tamanho {
		return host
	}

	return strings.Join(partes[len(partes)-tamanho:], ".")
}
