interface AssetsUrl {
  assetsUrl: string
  assetsApiUrl: string
}

// Endereço de exemplo: o servidor de arquivos da instituição não faz parte deste repositório.
export function getAssetsUrl(_production: boolean): AssetsUrl {
  const assetsUrl = 'https://assets.example.com'

  return { assetsUrl, assetsApiUrl: `${assetsUrl}/go` }
}
