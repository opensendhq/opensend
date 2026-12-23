import type { BrowserEngine } from '#api/types/interfaces/browser-views'

export const BROWSER_ENGINES: BrowserEngine[] = [
  { name: 'WebKit', backend: 'webkit', keepsProfile: false },
  { name: 'Chrome', backend: { type: 'chrome', url: false }, keepsProfile: true },
]

export const BROWSER_PROFILE_FOLDER: string = 'browser-profile'

export const BROWSER_REMOVE_RETRIES: number = 5

export const BROWSER_REMOVE_RETRY_MS: number = 100
