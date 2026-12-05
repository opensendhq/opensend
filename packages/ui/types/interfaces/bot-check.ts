export interface BotCheckProps {
  siteKey: string
  round: number
  onToken: (token: string) => void
  className?: string
}

export interface BotCheckWidgetOptions {
  sitekey: string
  theme: string
  size: string
  appearance: string
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

export interface BotCheckApi {
  render: (element: HTMLElement, options: BotCheckWidgetOptions) => string
  reset: (widget: string) => void
  remove: (widget: string) => void
}
