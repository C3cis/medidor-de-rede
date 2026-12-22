package rede

import "net/netip"

func contem(faixas []netip.Prefix, ip netip.Addr) bool {
	for _, f := range faixas {
		if f.Contains(ip) {
			return true
		}
	}

	return false
}
