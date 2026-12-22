package postgres

import (
	"encoding/json"
	"time"
)

type Teste struct {
	Id          string          `json:"id"`
	IniciadoEm  time.Time       `json:"startedAt"`
	ConcluidoEm *time.Time      `json:"finishedAt"`
	Resultado   json.RawMessage `json:"result"`
}
