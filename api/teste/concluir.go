package teste

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/netip"

	"github.com/C3cis/medidor-de-rede/api/postgres"
)

type Trio struct {
	Idle     float64 `binding:"gte=0,lte=60000" json:"idle"`
	Download float64 `binding:"gte=0,lte=60000" json:"download"`
	Upload   float64 `binding:"gte=0,lte=60000" json:"upload"`
}

type Resultado struct {
	Link         string          `binding:"omitempty,oneof=cabo wifi desconhecido" json:"link"`
	City         string          `binding:"max=120"                                json:"city"`
	DownloadMbps float64         `binding:"gte=0,lte=100000"                       json:"downloadMbps"`
	UploadMbps   float64         `binding:"gte=0,lte=100000"                       json:"uploadMbps"`
	LatencyMs    Trio            `json:"latencyMs"`
	JitterMs     Trio            `json:"jitterMs"`
	LossPct      *float64        `binding:"omitempty,gte=0,lte=100"                json:"lossPct"`
	Quality      string          `binding:"required,oneof=boa regular ruim"        json:"quality"`
	LoadedGrade  string          `binding:"required,oneof=A B C D F"               json:"loadedGrade"`
	Result       json.RawMessage `binding:"required"                               json:"result"`
}

const tamanhoMaximoResultado = 256 * 1024

var ErrResultadoGrande = errors.New("Resultado grande demais")

// Concluir só aceita o teste aberto pelo mesmo IP nos últimos 10 minutos.
func Concluir(ctx context.Context, id string, ip netip.Addr, r Resultado) error {
	if !postgres.IdValido(id) {
		return ErrNaoEncontrado
	}

	if len(r.Result) > tamanhoMaximoResultado || !json.Valid(r.Result) {
		return ErrResultadoGrande
	}

	tag, err := postgres.Speed.Exec(ctx, `
		UPDATE teste SET
			conexao = NULLIF($3, ''), cidade = NULLIF($4, ''),
			download_mbps = $5, upload_mbps = $6,
			latencia_ociosa_ms = $7, latencia_download_ms = $8, latencia_upload_ms = $9,
			jitter_ociosa_ms = $10, jitter_download_ms = $11, jitter_upload_ms = $12,
			perda_pct = $13, qualidade = $14, nota_carga = $15, resultado = $16,
			concluido_em = now()
		WHERE id = $1::uuid AND ip = $2 AND concluido_em IS NULL
			AND iniciado_em > now() - interval '10 minutes'`,
		id, ip.String(), r.Link, r.City, r.DownloadMbps, r.UploadMbps,
		r.LatencyMs.Idle, r.LatencyMs.Download, r.LatencyMs.Upload,
		r.JitterMs.Idle, r.JitterMs.Download, r.JitterMs.Upload,
		r.LossPct, r.Quality, r.LoadedGrade, r.Result,
	)
	if err != nil {
		return fmt.Errorf("erro ao concluir teste: %w", err)
	}

	if tag.RowsAffected() == 0 {
		return ErrJaConcluido
	}

	return nil
}
