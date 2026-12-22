import process from 'node:process'

// oxlint-disable-next-line import/no-namespace
import * as Sentry from '@sentry/nuxt'

import { name, version } from './package.json'

const dsn = process.env.NUXT_PUBLIC_SENTRY_DSN ?? ''

Sentry.init({
  dsn,
  tracesSampleRate: 0,
  release: `${name}@${version}`,
})
