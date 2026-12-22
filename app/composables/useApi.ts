// oxlint-disable typescript/explicit-function-return-type typescript/explicit-module-boundary-types no-underscore-dangle typescript/no-unsafe-assignment typescript/no-unsafe-member-access harlanzw/vue-require-composable-prefix typescript/no-unsafe-return
export function $api<T = GoRes>(
  url: string,
  options?: Parameters<ReturnType<typeof useNuxtApp>['$api']>[1],
) {
  return useNuxtApp().$api<T>(url, {
    onResponse({ response }) {
      if (typeof response._data === 'string') {
        response._data = { message: response._data }
      }
    },
    ...options,
  })
}

export const useApi = createUseFetch((callerOptions) => {
  const headers = useRequestHeaders([
    'x-forwarded-for',
    'x-real-ip',
    'x-forwarded-proto',
    'x-forwarded-host',
    'x-forwarded-port',
    'user-agent',
    'accept-language',
  ])

  return {
    $fetch: useNuxtApp().$api,
    headers,
    ...callerOptions,
  }
})
