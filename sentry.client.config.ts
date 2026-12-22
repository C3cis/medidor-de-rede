// oxlint-disable-next-line import/no-namespace
import * as Sentry from '@sentry/nuxt'

import { name, version } from './package.json'

const { sentryDsn } = useRuntimeConfig().public

Sentry.init({
  dsn: sentryDsn,
  dataCollection: {
    userInfo: true,
    cookies: true,
    httpHeaders: { request: true, response: true },
    httpBodies: ['incomingRequest', 'outgoingRequest', 'incomingResponse', 'outgoingResponse'],
    urlQueryParams: true,
    graphQL: { document: true, variables: true },
    genAI: { inputs: true, outputs: true },
    databaseQueryData: true,
    stackFrameVariables: true,
    frameContextLines: 7,
  },
  // oxlint-disable-next-line import/namespace
  integrations: [Sentry.replayIntegration()],
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1,
  tracesSampleRate: 0,
  release: `${name}@${version}`,
})
