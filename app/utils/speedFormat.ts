const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function fmtNumber(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—'
  return numero.format(n)
}

export function fmtDateTime(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(
    new Date(iso),
  )
}

export const networkLabel: Record<ConnectionContext['network'], string> = {
  interna: 'Interna CBPF',
  externa: 'Externa',
}

export const linkLabel: Record<ConnectionContext['link'], string> = {
  cabo: 'Cabo de rede',
  wifi: 'Wi-Fi',
  desconhecido: 'Não detectado',
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase()
}
