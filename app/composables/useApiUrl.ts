export function useApiUrl(): string {
  const { baseURL } = useRuntimeConfig().app

  if (import.meta.server) return 'http://127.0.0.1:8080'

  return `${baseURL.replace(/\/$/u, '')}/go`
}
