import {
  BOT_CHECK_APPEARANCE,
  BOT_CHECK_DEFAULT_THEME,
  BOT_CHECK_SIZE,
} from '#ui/constants/bot-check'
import { loadBotCheck } from '#ui/lib/bot-check'
import { cn } from '#ui/lib/utils'
import type { BotCheckApi, BotCheckProps } from '#ui/types/interfaces/bot-check'
import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'

export function BotCheck({ siteKey, round, onToken, className }: BotCheckProps) {
  const { resolvedTheme } = useTheme()
  const holder = useRef<HTMLDivElement>(null)
  const api = useRef<BotCheckApi | null>(null)
  const widget = useRef<string | null>(null)
  const report = useRef(onToken)
  const theme = useRef(resolvedTheme)

  useEffect(() => {
    report.current = onToken
  }, [onToken])

  useEffect(() => {
    let gone = false
    void loadBotCheck().then((loaded) => {
      if (gone || !loaded || !holder.current) return
      api.current = loaded
      widget.current = loaded.render(holder.current, {
        sitekey: siteKey,
        theme: theme.current ?? BOT_CHECK_DEFAULT_THEME,
        size: BOT_CHECK_SIZE,
        appearance: BOT_CHECK_APPEARANCE,
        callback: (token) => report.current(token),
        'expired-callback': () => report.current(''),
        'error-callback': () => report.current(''),
      })
    })
    return () => {
      gone = true
      if (api.current && widget.current) api.current.remove(widget.current)
      widget.current = null
    }
  }, [siteKey])

  useEffect(() => {
    if (round === 0 || !api.current || !widget.current) return
    report.current('')
    api.current.reset(widget.current)
  }, [round])

  return <div ref={holder} className={cn('empty:hidden', className)} />
}
