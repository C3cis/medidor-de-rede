package relatorio

const filtroSql = `concluido_em IS NOT NULL AND ip = $1::inet`

const colunasMedias = `count(*)::int, avg(download_mbps), avg(upload_mbps), avg(latencia_ociosa_ms),
	avg(jitter_ociosa_ms), avg(perda_pct)`

func (f Filtro) args() []any {
	return []any{f.Ip.String()}
}
