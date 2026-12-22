const PINGS_OCIOSO = 20
const DOWN_TAMANHOS = [100_000, 1_000_000, 10_000_000, 25_000_000]
const UP_TAMANHOS = [100_000, 1_000_000, 10_000_000, 25_000_000]
const PARALELO = 4
const LIMITE_PARALELO_MBPS = 100
const FASE_MAXIMA_MS = 12_000
const AMOSTRA_MS = 200

interface Contador {
  bytes: number
}

interface Medicao {
  mbps: number
  samples: SpeedSample[]
  rtts: number[]
}

function agora(): number {
  return performance.now()
}

async function esperar(ms: number): Promise<void> {
  // oxlint-disable-next-line promise/avoid-new
  await new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function mediana(xs: number[]): number {
  if (xs.length === 0) return 0

  const ordenado = xs.toSorted((a, b) => a - b)

  return ordenado[Math.floor(ordenado.length / 2)] ?? 0
}

function jitter(xs: number[]): number {
  if (xs.length < 2) return 0

  let soma = 0

  for (let i = 1; i < xs.length; i++) {
    soma += Math.abs((xs[i] ?? 0) - (xs[i - 1] ?? 0))
  }

  return soma / (xs.length - 1)
}

function arredondar(n: number): number {
  return Math.round(n * 10) / 10
}

function blocoAleatorio(tamanho: number): Uint8Array<ArrayBuffer> {
  const bloco = new Uint8Array(tamanho)
  const semente = new Uint8Array(65_536)

  crypto.getRandomValues(semente)

  for (let i = 0; i < tamanho; i += semente.length) {
    bloco.set(semente.subarray(0, Math.min(semente.length, tamanho - i)), i)
  }

  return bloco
}

function tipoConexao(): ConnectionContext['link'] {
  const conexao = (navigator as Navigator & { connection?: { type?: string } }).connection

  if (conexao?.type === 'ethernet') return 'cabo'
  if (conexao?.type === 'wifi') return 'wifi'
  return 'desconhecido'
}

function tempos(): TimingInfo {
  const [nav] = performance.getEntriesByType('navigation')

  if (!(nav instanceof PerformanceNavigationTiming)) {
    return { dnsMs: null, tcpMs: null, tlsMs: null }
  }

  const tls = nav.secureConnectionStart > 0 ? nav.connectEnd - nav.secureConnectionStart : null

  return {
    dnsMs: arredondar(nav.domainLookupEnd - nav.domainLookupStart),
    tcpMs: arredondar(nav.connectEnd - nav.connectStart),
    tlsMs: tls === null ? null : arredondar(tls),
  }
}

function segundosDeEspera(erro: unknown): number {
  if (typeof erro !== 'object' || erro === null || !('data' in erro)) return 0

  const { data } = erro

  if (typeof data !== 'object' || data === null || !('segundos' in data)) return 0

  return typeof data.segundos === 'number' ? data.segundos : 0
}

async function ping(base: string, signal: AbortSignal): Promise<number> {
  const inicio = agora()

  await fetch(`${base}/speed/ping?r=${Math.random()}`, { cache: 'no-store', signal })

  return agora() - inicio
}

async function pingsOciosos(base: string, signal: AbortSignal): Promise<number[]> {
  const rtts: number[] = []

  await ping(base, signal)

  for (let i = 0; i < PINGS_OCIOSO; i++) {
    // oxlint-disable-next-line no-await-in-loop
    rtts.push(await ping(base, signal))
  }

  return rtts
}

// Mede a latência enquanto a rede está ocupada, até `parar.value` virar true.
async function pingsSobCarga(
  base: string,
  signal: AbortSignal,
  parar: { value: boolean },
): Promise<number[]> {
  const rtts: number[] = []

  while (!parar.value && !signal.aborted) {
    // oxlint-disable-next-line no-await-in-loop
    rtts.push(await ping(base, signal).catch(() => Number.NaN))
    // oxlint-disable-next-line no-await-in-loop
    await esperar(150)
  }

  return rtts.filter((n) => Number.isFinite(n))
}

async function baixar(url: string, contador: Contador, signal: AbortSignal): Promise<void> {
  const res = await fetch(url, { cache: 'no-store', signal })

  if (!res.ok || !res.body) throw new Error('download')

  const leitor = res.body.getReader()

  for (;;) {
    // oxlint-disable-next-line no-await-in-loop
    const { done, value } = await leitor.read()

    if (done) break

    contador.bytes += value.byteLength
  }
}

async function enviar(
  url: string,
  corpo: Uint8Array<ArrayBuffer>,
  contador: Contador,
  signal: AbortSignal,
): Promise<void> {
  // oxlint-disable-next-line promise/avoid-new
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    let enviado = 0

    xhr.open('POST', url)
    xhr.setRequestHeader('Content-Type', 'application/octet-stream')
    xhr.upload.addEventListener('progress', (e) => {
      contador.bytes += e.loaded - enviado
      enviado = e.loaded
    })
    xhr.addEventListener('load', () => {
      contador.bytes += corpo.byteLength - enviado

      if (xhr.status === 200) resolve()
      else reject(new Error('upload'))
    })
    xhr.addEventListener('error', () => {
      reject(new Error('upload'))
    })
    signal.addEventListener('abort', () => {
      xhr.abort()
    })
    xhr.send(corpo)
  })
}

// Roda as etapas de tamanho crescente; passa a usar conexões paralelas quando a primeira
// medição já indica mais de 100 Mbps.
async function medirFase(
  base: string,
  signal: AbortSignal,
  onLive: (mbps: number) => void,
  etapa: (paralelo: number, tamanho: number, contador: Contador) => Promise<void>,
  tamanhos: number[],
): Promise<Medicao> {
  const contador: Contador = { bytes: 0 }
  const samples: SpeedSample[] = []
  const inicio = agora()
  const parar = { value: false }
  let anteriorBytes = 0
  let anteriorT = inicio
  let suave = 0

  const amostrador = setInterval(() => {
    const t = agora()
    const mbps = ((contador.bytes - anteriorBytes) * 8) / ((t - anteriorT) / 1000) / 1e6

    anteriorBytes = contador.bytes
    anteriorT = t
    suave = suave === 0 ? mbps : suave * 0.6 + mbps * 0.4
    samples.push({ t: Math.round(t - inicio), mbps: arredondar(mbps) })
    onLive(suave)
  }, AMOSTRA_MS)

  const rttsPromessa = pingsSobCarga(base, signal, parar)

  try {
    let paralelo = 1

    for (const tamanho of tamanhos) {
      if (agora() - inicio > FASE_MAXIMA_MS) break

      // oxlint-disable-next-line no-await-in-loop
      await etapa(paralelo, tamanho, contador)

      const mbps = (contador.bytes * 8) / ((agora() - inicio) / 1000) / 1e6

      if (mbps > LIMITE_PARALELO_MBPS) paralelo = PARALELO
    }
  } finally {
    clearInterval(amostrador)
    parar.value = true
  }

  const rtts = await rttsPromessa
  const corte = samples.length > 4 ? Math.floor(samples.length / 4) : 0
  const estaveis = samples.slice(corte).filter((s) => s.mbps > 0)
  const mbps =
    estaveis.length > 0
      ? estaveis.reduce((a, s) => a + s.mbps, 0) / estaveis.length
      : (contador.bytes * 8) / ((agora() - inicio) / 1000) / 1e6

  return { mbps: arredondar(mbps), samples, rtts }
}

export function useSpeedTest(): SpeedTest {
  const phase = useState<SpeedPhase>('speed-phase', () => 'idle')
  const live = useState<number>('speed-live', () => 0)
  const result = useState<SpeedResult | null>('speed-result', () => null)
  const error = useState<string>('speed-error', () => '')
  const waitSeconds = useState<number>('speed-wait', () => 0)
  const running = computed(() => !['idle', 'done', 'error'].includes(phase.value))
  const base = useApiUrl()
  const { push } = useSpeedHistory()

  function contarEspera(segundos: number): void {
    waitSeconds.value = segundos

    const intervalo = setInterval(() => {
      waitSeconds.value = Math.max(0, waitSeconds.value - 1)

      if (waitSeconds.value === 0) clearInterval(intervalo)
    }, 1000)
  }

  async function iniciar(): Promise<string | null> {
    try {
      const res = await $api<TesteInicioRes>('/teste', { method: 'POST' })

      return res.id
    } catch (error_) {
      const segundos = segundosDeEspera(error_)

      if (segundos > 0) {
        contarEspera(segundos)
        error.value = `Aguarde ${segundos} s para testar novamente.`
      } else {
        error.value = 'Não foi possível iniciar o teste. Verifique sua conexão e tente novamente.'
      }

      phase.value = 'error'

      return null
    }
  }

  async function start(): Promise<void> {
    if (running.value || waitSeconds.value > 0) return

    error.value = ''
    phase.value = 'starting'
    live.value = 0

    const id = await iniciar()

    if (!id) return

    const controle = new AbortController()
    const { signal } = controle
    const startedAt = new Date().toISOString()

    try {
      const contexto = await $api<SpeedContextRes>('/speed/context')

      phase.value = 'latency'

      const ociosos = await pingsOciosos(base, signal)

      phase.value = 'download'

      const down = await medirFase(
        base,
        signal,
        (mbps) => {
          live.value = mbps
        },
        async (paralelo, tamanho, contador) => {
          const baixarUm = async (): Promise<void> => {
            await baixar(`${base}/speed/down?bytes=${tamanho}&r=${Math.random()}`, contador, signal)
          }

          await Promise.all(Array.from({ length: paralelo }, baixarUm))
        },
        DOWN_TAMANHOS,
      )

      phase.value = 'upload'
      live.value = 0

      const corpos = new Map(UP_TAMANHOS.map((t) => [t, blocoAleatorio(t)]))
      const up = await medirFase(
        base,
        signal,
        (mbps) => {
          live.value = mbps
        },
        async (paralelo, tamanho, contador) => {
          const corpo = corpos.get(tamanho) ?? blocoAleatorio(tamanho)

          const enviarUm = async (): Promise<void> => {
            await enviar(`${base}/speed/up`, corpo, contador, signal)
          }

          await Promise.all(Array.from({ length: paralelo }, enviarUm))
        },
        UP_TAMANHOS,
      )

      phase.value = 'diagnostics'

      const diag = await $api<SpeedDiagnosticsRes>('/speed/diagnostics')
      const timing = tempos()
      const r: SpeedResult = {
        id,
        startedAt,
        context: {
          link: tipoConexao(),
          network: contexto.network,
          provider: contexto.provider,
          city: contexto.city,
          ip: contexto.ip,
        },
        downloadMbps: down.mbps,
        uploadMbps: up.mbps,
        latencyMs: {
          idle: arredondar(mediana(ociosos)),
          download: arredondar(mediana(down.rtts)),
          upload: arredondar(mediana(up.rtts)),
        },
        jitterMs: {
          idle: arredondar(jitter(ociosos)),
          download: arredondar(jitter(down.rtts)),
          upload: arredondar(jitter(up.rtts)),
        },
        lossPct: diag.lossPct,
        mtu: diag.mtu,
        simulated: diag.simulated,
        samples: { download: down.samples, upload: up.samples },
        checks: [],
        route: diag.route,
        tech: [],
      }

      r.checks = buildChecks(r, timing)
      r.tech = [
        { key: 'ID do teste', value: id },
        { key: 'Servidor', value: globalThis.location.host },
        { key: 'IP', value: contexto.ip },
        { key: 'DNS', value: timing.dnsMs === null ? '—' : `${fmtNumber(timing.dnsMs)} ms` },
        {
          key: 'Handshake TCP',
          value: timing.tcpMs === null ? '—' : `${fmtNumber(timing.tcpMs)} ms`,
        },
        {
          key: 'Handshake TLS',
          value: timing.tlsMs === null ? '—' : `${fmtNumber(timing.tlsMs)} ms`,
        },
        { key: 'MTU', value: r.mtu === null ? '—' : `${r.mtu} bytes` },
        { key: 'Pings ociosos', value: String(ociosos.length) },
        { key: 'Pings sob carga', value: String(down.rtts.length + up.rtts.length) },
        { key: 'Navegador', value: navigator.userAgent },
      ]

      if (r.simulated) {
        r.tech.push({ key: 'Diagnóstico', value: 'Simulado (ambiente de desenvolvimento)' })
      }

      const { level } = overallLevel(r)

      await $api('/teste', {
        method: 'PUT',
        body: {
          id,
          link: r.context.link,
          city: r.context.city ?? '',
          downloadMbps: r.downloadMbps,
          uploadMbps: r.uploadMbps,
          latencyMs: r.latencyMs,
          jitterMs: r.jitterMs,
          lossPct: r.lossPct,
          quality: level,
          loadedGrade: loadedGrade(r),
          result: r,
        },
      }).catch(() => null)

      result.value = r
      live.value = r.downloadMbps
      push(r)
      phase.value = 'done'
      contarEspera(30)
      await navigateTo({ query: { teste: id } }, { replace: true })
    } catch {
      controle.abort()
      error.value = 'A conexão caiu no meio do teste. Confira a rede e tente de novo.'
      phase.value = 'error'
    }
  }

  async function load(id: string): Promise<void> {
    const res = await $api<TesteRes>('/teste', { query: { id } }).catch(() => null)

    if (!res) {
      error.value = 'Teste não encontrado.'

      return
    }

    result.value = res.result
    live.value = res.result.downloadMbps
    phase.value = 'done'
  }

  return { phase, live, result, error, waitSeconds, running, start, load }
}
