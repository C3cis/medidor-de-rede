package relatorio

import (
	"net/netip"
	"time"
)

type Filtro struct {
	Ip netip.Addr
}

type Medias struct {
	Total        int      `json:"total"`
	DownloadMbps *float64 `json:"downloadMbps"`
	UploadMbps   *float64 `json:"uploadMbps"`
	LatenciaMs   *float64 `json:"latenciaMs"`
	JitterMs     *float64 `json:"jitterMs"`
	PerdaPct     *float64 `json:"perdaPct"`
}

type Resumo struct {
	Medias

	DownloadMediana *float64 `json:"downloadMediana"`
	Boa             int      `json:"boa"`
	Regular         int      `json:"regular"`
	Ruim            int      `json:"ruim"`
}

type Grupo struct {
	Medias

	Chave string `json:"chave"`
}

type Recente struct {
	Id           string    `json:"id"`
	ConcluidoEm  time.Time `json:"concluidoEm"`
	Rede         string    `json:"rede"`
	Provedor     string    `json:"provedor"`
	Conexao      string    `json:"conexao"`
	DownloadMbps float64   `json:"downloadMbps"`
	UploadMbps   float64   `json:"uploadMbps"`
	LatenciaMs   float64   `json:"latenciaMs"`
	JitterMs     float64   `json:"jitterMs"`
	PerdaPct     *float64  `json:"perdaPct"`
	Qualidade    string    `json:"qualidade"`
}

type Page struct {
	Ip       string    `json:"ip"`
	Resumo   Resumo    `json:"resumo"`
	PorRede  []Grupo   `json:"porRede"`
	PorDia   []Grupo   `json:"porDia"`
	PorHora  []Grupo   `json:"porHora"`
	Recentes []Recente `json:"recentes"`
}
