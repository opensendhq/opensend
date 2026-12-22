import { defineApp } from 'convex/server'
import { v } from 'convex/values'

export default defineApp({
  env: {
    OPENSEND_API_KEY: v.string(),
    WEBHOOK_SECRET: v.string(),
  },
})
