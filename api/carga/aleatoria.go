package carga

import (
	"crypto/rand"
	"io"
)

const tamanhoBloco = 1 << 20

// O bloco é gerado uma vez e repetido: bytes aleatórios não comprimem e o servidor não gasta
// CPU gerando entropia a cada download.
//
//nolint:gochecknoglobals
var bloco = func() []byte {
	b := make([]byte, tamanhoBloco)
	_, _ = rand.Read(b)

	return b
}()

type repetidor struct {
	pos int
}

func (r *repetidor) Read(p []byte) (int, error) {
	n := copy(p, bloco[r.pos:])
	r.pos = (r.pos + n) % tamanhoBloco

	return n, nil
}

func Aleatoria(n int64) io.Reader {
	return io.LimitReader(&repetidor{}, n)
}
