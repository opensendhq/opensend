import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import {
  BROWSER_ENGINES,
  BROWSER_PROFILE_FOLDER,
  BROWSER_REMOVE_RETRIES,
  BROWSER_REMOVE_RETRY_MS,
} from '#api/constants/browser-views'
import type {
  BrowserEngine,
  BrowserView,
  BrowserViewSize,
} from '#api/types/interfaces/browser-views'

const openedView = async (
  { name, backend, keepsProfile }: BrowserEngine,
  address: string,
  folder: string,
  size: BrowserViewSize,
): Promise<BrowserView | null> => {
  try {
    const view = new Bun.WebView({
      ...size,
      backend,
      ...(keepsProfile ? { dataStore: { directory: join(folder, BROWSER_PROFILE_FOLDER) } } : {}),
    })
    await view.navigate(address)
    return { name, view }
  } catch {
    return null
  }
}

export const openedViews = async (
  address: string,
  folder: string,
  size: BrowserViewSize,
): Promise<BrowserView[]> => {
  const views = await Promise.all(
    BROWSER_ENGINES.map((engine) => openedView(engine, address, folder, size)),
  )
  return views.filter((view) => view !== null)
}

export const closeViews = async (folder: string): Promise<void> => {
  Bun.WebView.closeAll()
  await rm(folder, {
    recursive: true,
    force: true,
    maxRetries: BROWSER_REMOVE_RETRIES,
    retryDelay: BROWSER_REMOVE_RETRY_MS,
  })
}
