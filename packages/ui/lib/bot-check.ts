import {
  BOT_CHECK_GLOBAL,
  BOT_CHECK_SCRIPT_MARK,
  BOT_CHECK_SCRIPT_URL,
} from '#ui/constants/bot-check'
import type { BotCheckApi } from '#ui/types/interfaces/bot-check'

let loading: Promise<BotCheckApi | null> | null = null

const apiOf = (): BotCheckApi | null => {
  const held: unknown = Reflect.get(window, BOT_CHECK_GLOBAL)
  return typeof held === 'object' && held !== null && 'render' in held ? (held as BotCheckApi) : null
}

export const loadBotCheck = (): Promise<BotCheckApi | null> => {
  const ready = apiOf()
  if (ready) return Promise.resolve(ready)
  if (loading) return loading

  loading = new Promise<BotCheckApi | null>((resolve) => {
    const script = document.createElement('script')
    script.src = BOT_CHECK_SCRIPT_URL
    script.async = true
    script.defer = true
    script.setAttribute(BOT_CHECK_SCRIPT_MARK, '')
    script.addEventListener('load', () => resolve(apiOf()))
    script.addEventListener('error', () => {
      loading = null
      script.remove()
      resolve(null)
    })
    document.head.append(script)
  })
  return loading
}
