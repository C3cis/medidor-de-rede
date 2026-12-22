type QualityLevel = 'boa' | 'regular' | 'ruim'
type CheckStatus = 'ok' | 'warn' | 'fail'
type LoadedGrade = 'A' | 'B' | 'C' | 'D' | 'F'
type SpeedPhase =
  | 'idle'
  | 'starting'
  | 'latency'
  | 'download'
  | 'upload'
  | 'diagnostics'
  | 'done'
  | 'error'

interface ConnectionContext {
  link: 'cabo' | 'wifi' | 'desconhecido'
  network: 'interna' | 'externa'
  provider?: string
  city?: string
  ip: string
}

interface SpeedSample {
  t: number
  mbps: number
}

interface SpeedTrio {
  idle: number
  download: number
  upload: number
}

interface SpeedCheck {
  id: string
  name: string
  detail: string
  status: CheckStatus
}

interface SpeedHop {
  hop: number
  host: string
  ms: number
}

interface SpeedResult {
  id: string
  startedAt: string
  context: ConnectionContext
  downloadMbps: number
  uploadMbps: number
  latencyMs: SpeedTrio
  jitterMs: SpeedTrio
  lossPct: number | null
  mtu: number | null
  simulated: boolean
  samples: { download: SpeedSample[]; upload: SpeedSample[] }
  checks: SpeedCheck[]
  route: SpeedHop[]
  tech: { key: string; value: string }[]
}

interface NavItem {
  id: string
  label: string
  hint?: string
  hintClass?: string
}

interface SpeedContextRes {
  ip: string
  network: ConnectionContext['network']
  provider: string
  city: string
}

interface SpeedDiagnosticsRes {
  lossPct: number | null
  route: SpeedHop[]
  mtu: number | null
  simulated: boolean
}

interface TesteInicioRes {
  id: string
}

interface TesteAguardeRes {
  message: string
  segundos: number
}

interface TesteRes {
  id: string
  startedAt: string
  finishedAt: string | null
  result: SpeedResult
}

interface TimingInfo {
  dnsMs: number | null
  tcpMs: number | null
  tlsMs: number | null
}

interface MetricLevels {
  download: QualityLevel
  upload: QualityLevel
  latency: QualityLevel
  jitter: QualityLevel
  loss: QualityLevel
}

interface Stability {
  min: number
  max: number
  median: number
  label: 'Estável' | 'Oscilando' | 'Instável'
}

interface HistoryEntry {
  id: string
  startedAt: string
  downloadMbps: number
  uploadMbps: number
  latencyMs: number
  jitterMs: number
  level: QualityLevel
}

interface RealTask {
  name: string
  detail: string
  value: string
  status: CheckStatus
}

interface BarItem {
  label: string
  value: number | null
  sub?: string
}

interface SpeedTest {
  phase: Ref<SpeedPhase>
  live: Ref<number>
  result: Ref<SpeedResult | null>
  error: Ref<string>
  waitSeconds: Ref<number>
  running: ComputedRef<boolean>
  start: () => Promise<void>
  load: (id: string) => Promise<void>
}

interface SpeedHistory {
  entries: Ref<HistoryEntry[]>
  push: (r: SpeedResult) => void
  clear: () => void
  vsAverage: (r: SpeedResult) => number | undefined
  betterThanPct: (r: SpeedResult) => number | undefined
}
