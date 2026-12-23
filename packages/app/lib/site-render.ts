import {
  SITE_RENDER_HEAD_END,
  SITE_RENDER_LATE_PRELOAD,
  SITE_RENDER_SCRIPT_PRELOAD,
} from '@/constants/site-render'

export const scriptsLast = (html: string): string => {
  const end = html.indexOf(SITE_RENDER_HEAD_END)
  if (end < 0) return html
  const head = html.slice(0, end)
  const preloads = head.match(SITE_RENDER_SCRIPT_PRELOAD) ?? []
  const late = preloads.map((link) =>
    link.replace(SITE_RENDER_SCRIPT_PRELOAD, SITE_RENDER_LATE_PRELOAD),
  )
  return `${head.replace(SITE_RENDER_SCRIPT_PRELOAD, '')}${late.join('')}${html.slice(end)}`
}
