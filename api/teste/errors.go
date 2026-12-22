//nolint:staticcheck
package teste

import (
	"errors"
	"fmt"
)

var (
	ErrNaoEncontrado = errors.New("Teste não encontrado")
	ErrJaConcluido   = errors.New("Este teste já foi concluído ou expirou")
)

// AguardeError é erro de usuário: mais de um teste do mesmo IP dentro do intervalo mínimo.
type AguardeError struct {
	Segundos int
}

func (e AguardeError) Error() string {
	return fmt.Sprintf("Aguarde %d s para testar novamente", e.Segundos)
}
