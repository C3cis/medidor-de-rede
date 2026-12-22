package diagnostico

type Salto struct {
	Hop  int     `json:"hop"`
	Host string  `json:"host"`
	Ms   float64 `json:"ms"`
}

type Resultado struct {
	LossPct   *float64 `json:"lossPct"`
	Route     []Salto  `json:"route"`
	Mtu       *int     `json:"mtu"`
	Simulated bool     `json:"simulated"`
}
