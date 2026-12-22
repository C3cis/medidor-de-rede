const aberto = ref(false)
const titulo = ref('')
const tipo = ref<'success' | 'error'>('success')

function toast(opts: { titulo: string; tipo?: 'success' | 'error' }): void {
  aberto.value = false

  setTimeout(() => {
    titulo.value = opts.titulo
    tipo.value = opts.tipo ?? 'success'
    aberto.value = true
  }, 50)
}

export const useToast = { aberto, titulo, tipo, toast }
