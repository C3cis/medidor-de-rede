interface RelatorioMedias {
  total: number
  downloadMbps: number | null
  uploadMbps: number | null
  latenciaMs: number | null
  jitterMs: number | null
  perdaPct: number | null
}

interface RelatorioResumo extends RelatorioMedias {
  downloadMediana: number | null
  boa: number
  regular: number
  ruim: number
}

interface RelatorioGrupo extends RelatorioMedias {
  chave: string
}

interface RelatorioRecente {
  id: string
  concluidoEm: string
  rede: ConnectionContext['network']
  provedor: string
  conexao: string
  downloadMbps: number
  uploadMbps: number
  latenciaMs: number
  jitterMs: number
  perdaPct: number | null
  qualidade: QualityLevel
}

interface RelatorioPage {
  ip: string
  resumo: RelatorioResumo
  porRede: RelatorioGrupo[]
  porDia: RelatorioGrupo[]
  porHora: RelatorioGrupo[]
  recentes: RelatorioRecente[]
}
