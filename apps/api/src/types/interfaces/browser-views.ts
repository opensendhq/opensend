export interface BrowserEngine {
  name: string
  backend: Bun.WebView.Backend
  keepsProfile: boolean
}

export interface BrowserView {
  name: string
  view: Bun.WebView
}

export interface BrowserViewSize {
  width: number
  height: number
}
