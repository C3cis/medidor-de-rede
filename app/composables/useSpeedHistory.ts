const CHAVE = 'speed-history'
const MAXIMO = 20

function isHistoryEntry(d: unknown): d is HistoryEntry {
  return typeof d === 'object' && d !== null && 'id' in d && 'downloadMbps' in d && 'level' in d
}

function ler(): HistoryEntry[] {
  try {
    const bruto = localStorage.getItem(CHAVE)

    const dados: unknown = bruto ? JSON.parse(bruto) : []

    return Array.isArray(dados) ? dados.filter((d) => isHistoryEntry(d)) : []
  } catch {
    return []
  }
}

function gravar(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(entries))
  } catch {
    // localStorage cheio ou bloqueado: o histórico só deixa de persistir.
  }
}

export function useSpeedHistory(): SpeedHistory {
  const entries = useState<HistoryEntry[]>('speed-history', () => [])

  onMounted(() => {
    entries.value = ler()
  })

  function anteriores(r: SpeedResult): HistoryEntry[] {
    return entries.value.filter((e) => e.id !== r.id)
  }

  function push(r: SpeedResult): void {
    const entry: HistoryEntry = {
      id: r.id,
      startedAt: r.startedAt,
      downloadMbps: r.downloadMbps,
      uploadMbps: r.uploadMbps,
      latencyMs: r.latencyMs.idle,
      jitterMs: r.jitterMs.idle,
      level: overallLevel(r).level,
    }

    entries.value = [entry, ...ler().filter((e) => e.id !== r.id)].slice(0, MAXIMO)
    gravar(entries.value)
  }

  function clear(): void {
    entries.value = []
    gravar([])
  }

  function vsAverage(r: SpeedResult): number | undefined {
    const outros = anteriores(r)

    if (outros.length === 0) return undefined

    const media = outros.reduce((a, e) => a + e.downloadMbps, 0) / outros.length

    if (media <= 0) return undefined

    return Math.round(((r.downloadMbps - media) / media) * 100)
  }

  function betterThanPct(r: SpeedResult): number | undefined {
    const outros = anteriores(r)

    if (outros.length === 0) return undefined

    const piores = outros.filter((e) => e.downloadMbps < r.downloadMbps).length

    return Math.round((piores / outros.length) * 100)
  }

  return { entries, push, clear, vsAverage, betterThanPct }
}
