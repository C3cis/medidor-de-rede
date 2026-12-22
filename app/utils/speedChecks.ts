function fromLevel(level: QualityLevel): CheckStatus {
  if (level === 'boa') return 'ok'
  if (level === 'regular') return 'warn'
  return 'fail'
}

export function buildChecks(r: SpeedResult, t: TimingInfo): SpeedCheck[] {
  const m = metricLevels(r)
  const grade = loadedGrade(r)

  let bloat: CheckStatus = 'fail'

  if (grade === 'A' || grade === 'B') bloat = 'ok'
  else if (grade === 'C') bloat = 'warn'

  let mtu: CheckStatus = 'warn'

  if (r.mtu !== null && r.mtu >= 1500) mtu = 'ok'

  let dns: CheckStatus = 'warn'

  if (t.dnsMs !== null && t.dnsMs < 100) dns = 'ok'

  return [
    {
      id: 'download',
      name: 'Download',
      detail: `${fmtNumber(r.downloadMbps)} Mbps (bom ≥ 100)`,
      status: fromLevel(m.download),
    },
    {
      id: 'upload',
      name: 'Upload',
      detail: `${fmtNumber(r.uploadMbps)} Mbps (bom ≥ 20)`,
      status: fromLevel(m.upload),
    },
    {
      id: 'latency',
      name: 'Latência',
      detail: `${fmtNumber(r.latencyMs.idle)} ms ociosa (bom < 50)`,
      status: fromLevel(m.latency),
    },
    {
      id: 'jitter',
      name: 'Jitter',
      detail: `${fmtNumber(r.jitterMs.idle)} ms (bom < 20)`,
      status: fromLevel(m.jitter),
    },
    {
      id: 'loss',
      name: 'Perda de pacotes',
      detail:
        r.lossPct === null
          ? 'Não medida: o ping do servidor não teve resposta'
          : `${fmtNumber(r.lossPct)} % (bom < 1)`,
      status: r.lossPct === null ? 'warn' : fromLevel(m.loss),
    },
    {
      id: 'bufferbloat',
      name: 'Latência sob carga',
      detail: `Nota ${grade}`,
      status: bloat,
    },
    {
      id: 'dns',
      name: 'Resolução de DNS',
      detail: t.dnsMs === null ? 'Sem dados do navegador' : `${fmtNumber(t.dnsMs)} ms`,
      status: dns,
    },
    {
      id: 'mtu',
      name: 'MTU do caminho',
      detail: r.mtu === null ? 'Não medido' : `${r.mtu} bytes`,
      status: mtu,
    },
  ]
}

export function buildSummary(r: SpeedResult): string {
  const { level, alerts } = overallLevel(r)
  const linhas = [
    `Teste de rede CBPF #${shortId(r.id)} - ${fmtDateTime(r.startedAt)}`,
    `IP: ${r.context.ip} · Rede: ${networkLabel[r.context.network]} · Conexão: ${linkLabel[r.context.link]}`,
    `Download: ${fmtNumber(r.downloadMbps)} Mbps`,
    `Upload: ${fmtNumber(r.uploadMbps)} Mbps`,
    `Latência: ${fmtNumber(r.latencyMs.idle)} ms`,
    `Jitter: ${fmtNumber(r.jitterMs.idle)} ms`,
    `Perda de pacotes: ${r.lossPct === null ? 'não medida' : `${fmtNumber(r.lossPct)} %`}`,
    `Qualidade: ${levelLabel[level]}${alerts.length > 0 ? ` (${alerts.join(', ')})` : ''}`,
  ]

  return linhas.join('\n')
}
