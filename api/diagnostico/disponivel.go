package diagnostico

import (
	"os/exec"
	"runtime"
)

// Os argumentos de ping, mtr e tracepath seguem o iputils/mtr do Linux do Containerfile.
func disponivel(binario string) bool {
	if runtime.GOOS != "linux" {
		return false
	}

	_, err := exec.LookPath(binario)

	return err == nil
}
