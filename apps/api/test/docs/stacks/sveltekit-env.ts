import { defineEnvVars } from '@sveltejs/kit/env'

export const variables = defineEnvVars({
  OPENSEND_API_KEY: {},
  WEBHOOK_SECRET: {},
})
