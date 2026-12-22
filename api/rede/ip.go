package rede

import (
	"errors"
	"net/netip"
)

var ErrIpInvalido = errors.New("IP inválido")

func Ip(texto string) (netip.Addr, error) {
	ip, err := netip.ParseAddr(texto)
	if err != nil {
		return netip.Addr{}, ErrIpInvalido
	}

	return ip.Unmap().WithZone(""), nil
}
