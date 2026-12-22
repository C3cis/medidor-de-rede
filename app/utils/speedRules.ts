const rank: Record<QualityLevel, number> = { boa: 2, regular: 1, ruim: 0 }

function worst(...levels: QualityLevel[]): QualityLevel {
  let pior: QualityLevel = 'boa'

  for (const l of levels) {
    if (rank[l] < rank[pior]) pior = l
  }

  return pior
}

function higher(v: number, good: number, ok: number): QualityLevel {
  if (v >= good) return 'boa'
  if (v >= ok) return 'regular'
  return 'ruim'
}

function lower(v: number, good: number, ok: number): QualityLevel {
  if (v < good) return 'boa'
  if (v <= ok) return 'regular'
  return 'ruim'
}

export function metricLevels(r: SpeedResult): MetricLevels {
  return {
    download: higher(r.downloadMbps, 100, 25),
    upload: higher(r.uploadMbps, 20, 5),
    latency: lower(r.latencyMs.idle, 50, 100),
    jitter: lower(r.jitterMs.idle, 20, 50),
    loss: r.lossPct === null ? 'boa' : lower(r.lossPct, 1, 2.5),
  }
}

// Jitter só gera alerta: jitter "ruim" limita o geral a "regular", mas não o derruba.
export function overallLevel(r: SpeedResult): { level: QualityLevel; alerts: string[] } {
  const m = metricLevels(r)
  let level = worst(m.download, m.upload, m.latency, m.loss)

  if (m.jitter === 'ruim') level = worst(level, 'regular')

  const alerts = m.jitter === 'boa' ? [] : ['Jitter alto']

  return { level, alerts }
}

// Bufferbloat: quanto a latência sobe com a rede ocupada.
export function loadedGrade(r: SpeedResult): LoadedGrade {
  const rise = Math.max(r.latencyMs.download, r.latencyMs.upload) - r.latencyMs.idle

  if (rise < 5) return 'A'
  if (rise < 30) return 'B'
  if (rise < 60) return 'C'
  if (rise < 200) return 'D'
  return 'F'
}

export function transferSeconds(gb: number, mbps: number): number {
  return (gb * 8000) / mbps
}

export function formatDuration(s: number): string {
  if (!Number.isFinite(s)) return '—'
  if (s < 90) return `~${Math.round(s)} s`

  const min = Math.round(s / 60)

  if (min < 60) return `~${min} min`
  return `~${Math.floor(min / 60)} h ${min % 60} min`
}

// Coeficiente de variação das amostras (desvio / média).
export function stability(samples: SpeedSample[]): Stability {
  const xs = samples.map((s) => s.mbps)

  if (xs.length === 0) return { min: 0, max: 0, median: 0, label: 'Estável' }

  const mean = xs.reduce((a, b) => a + b, 0) / xs.length
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length)
  const sorted = xs.toSorted((a, b) => a - b)
  const cv = mean > 0 ? sd / mean : 0

  let label: Stability['label'] = 'Instável'

  if (cv < 0.15) label = 'Estável'
  else if (cv < 0.35) label = 'Oscilando'

  return {
    min: sorted[0] ?? 0,
    max: sorted.at(-1) ?? 0,
    median: sorted[Math.floor(sorted.length / 2)] ?? 0,
    label,
  }
}

// Salto com maior aumento de atraso: destacado em amarelo na tela.
export function worstHop(route: SpeedHop[]): { hop: number; delta: number } {
  let best = { hop: 0, delta: 0 }

  for (let i = 1; i < route.length; i++) {
    const atual = route[i]
    const anterior = route[i - 1]

    if (atual && anterior && atual.ms - anterior.ms > best.delta) {
      best = { hop: atual.hop, delta: atual.ms - anterior.ms }
    }
  }

  return best
}

export const levelText: Record<QualityLevel, string> = {
  boa: 'text-good',
  regular: 'text-warn',
  ruim: 'text-bad',
}

export const levelLabel: Record<QualityLevel, string> = {
  boa: 'Boa',
  regular: 'Regular',
  ruim: 'Ruim',
}
