export default defineNuxtPlugin(() => {
  const api = $fetch.create({ baseURL: useApiUrl() })

  return {
    provide: {
      api,
    },
  }
})
