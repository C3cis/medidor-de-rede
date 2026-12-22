package diagnostico

func simulado() Resultado {
	perda := 0.0
	mtu := 1500

	return Resultado{
		LossPct: &perda,
		Route: []Salto{
			{Hop: 1, Host: "192.0.2.1", Ms: 0.4},
			{Hop: 2, Host: "198.51.100.1", Ms: 1.8},
			{Hop: 3, Host: "198.51.100.2", Ms: 2.6},
			{Hop: 4, Host: "198.51.100.3", Ms: 9.7},
			{Hop: 5, Host: "198.51.100.4", Ms: 11.2},
			{Hop: 6, Host: "cliente", Ms: 12.4},
		},
		Mtu:       &mtu,
		Simulated: true,
	}
}
