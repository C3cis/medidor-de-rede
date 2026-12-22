const legendaPadrao: Record<QualityLevel, string> = {
  boa: 'Normal',
  regular: 'Acima do ideal',
  ruim: 'Alto',
}

export function heroSubtext(r: SpeedResult): string {
  const m = metricLevels(r)
  const grade = loadedGrade(r)
  const partes: string[] = []

  const vazao = m.download === 'boa' && m.upload === 'boa' && m.latency === 'boa'
  partes.push(
    vazao ? 'Throughput e RTT dentro do esperado' : 'Throughput ou RTT abaixo do esperado',
  )

  if (r.lossPct === null) partes.push('perda de pacotes não medida')
  else if (r.lossPct === 0) partes.push('sem perda de pacotes')
  else partes.push(`${fmtNumber(r.lossPct)} % de perda de pacotes`)

  partes.push(
    grade === 'A' || grade === 'B' ? 'sem bufferbloat' : `com bufferbloat (nota ${grade})`,
  )

  let texto = `${partes.slice(0, -1).join(', ')} e ${partes.at(-1) ?? ''}.`

  if (m.jitter !== 'boa') {
    texto += ` Jitter de ${fmtNumber(r.jitterMs.idle)} ms acima do recomendado para tráfego em tempo real (VoIP/vídeo, ideal < 20 ms).`
  }

  return texto
}

export function miniCaption(metric: keyof MetricLevels, r: SpeedResult): string {
  const level = metricLevels(r)[metric]

  if (metric === 'loss') {
    if (r.lossPct === null) return 'Não medida'
    if (r.lossPct === 0) return 'Nenhum perdido'
  }

  if (metric === 'upload' || metric === 'download') {
    return { boa: 'Normal', regular: 'Abaixo do ideal', ruim: 'Baixo' }[level]
  }

  return legendaPadrao[level]
}

export function levelStroke(level: QualityLevel): string {
  return { boa: 'stroke-good', regular: 'stroke-warn', ruim: 'stroke-bad' }[level]
}

export function videoCallOk(r: SpeedResult): boolean {
  return r.downloadMbps >= 3 && r.uploadMbps >= 3 && r.jitterMs.idle < 30 && r.latencyMs.idle < 150
}

export function realTasks(r: SpeedResult): RealTask[] {
  let remoto: CheckStatus = 'fail'
  let remotoTexto = 'Lento'

  if (r.latencyMs.idle < 50) {
    remoto = 'ok'
    remotoTexto = 'Fluido'
  } else if (r.latencyMs.idle < 100) {
    remoto = 'warn'
    remotoTexto = 'Aceitável'
  }

  return [
    {
      name: 'Baixar 1 GB',
      detail: 'Arquivo grande, imagem de sistema',
      value: formatDuration(transferSeconds(1, r.downloadMbps)),
      status: 'ok',
    },
    {
      name: 'Enviar 1 GB',
      detail: 'Upload para o cluster ou para a nuvem',
      value: formatDuration(transferSeconds(1, r.uploadMbps)),
      status: 'ok',
    },
    {
      name: 'Baixar um dataset de 50 GB',
      detail: 'Dados de experimento',
      value: formatDuration(transferSeconds(50, r.downloadMbps)),
      status: 'ok',
    },
    {
      name: 'Videochamada HD',
      detail: 'Precisa de 3 Mbps nos dois sentidos e jitter < 30 ms',
      value: videoCallOk(r) ? 'Estável' : 'Pode travar',
      status: videoCallOk(r) ? 'ok' : 'warn',
    },
    {
      name: 'Streaming 4K',
      detail: 'Precisa de 25 Mbps de download',
      value: r.downloadMbps >= 25 ? 'Sem engasgos' : 'Pode engasgar',
      status: r.downloadMbps >= 25 ? 'ok' : 'warn',
    },
    {
      name: 'Acesso remoto (SSH, RDP)',
      detail: 'Depende da latência',
      value: remotoTexto,
      status: remoto,
    },
  ]
}

export function insideCbpf(host: string): boolean {
  return host.startsWith('192.0.2.') || host.toLowerCase().startsWith('2001:db8:')
}

export const checkIcon: Record<CheckStatus, string> = {
  ok: 'lucide:check',
  warn: 'lucide:alert-triangle',
  fail: 'lucide:x',
}

export const checkText: Record<CheckStatus, string> = {
  ok: 'text-good-soft',
  warn: 'text-warn',
  fail: 'text-bad',
}

export const phaseLabel: Record<SpeedPhase, string> = {
  idle: '',
  starting: 'Preparando o teste',
  latency: 'Medindo latência',
  download: 'Medindo download',
  upload: 'Medindo upload',
  diagnostics: 'Rodando diagnóstico no servidor',
  done: 'Teste concluído',
  error: 'O teste falhou',
}
