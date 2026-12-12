import { DASHBOARD_FONT_TYPES, DASHBOARD_IMAGE_TYPES } from '#api/constants/dashboard-images'
import { FAKE_FONT_ADDRESS, FAKE_FONT_WOFF2, FAKE_IMAGE_PNG } from '#api/constants/fake-images'
import type { FakeImages } from '#api/types/interfaces/fake-images'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

export const fakeImageBytes = (encoded: string = FAKE_IMAGE_PNG): DashboardBytes =>
  Uint8Array.from(atob(encoded), (letter) => letter.charCodeAt(0))

export const fakeImages = (): FakeImages => {
  const calls: string[] = []
  const faults = new Map<string, string>()
  return {
    calls,
    faults,
    download: async (url) => {
      calls.push(url)
      const reason = faults.get(url)
      if (reason !== undefined) return { ok: false, reason }
      return FAKE_FONT_ADDRESS.test(url)
        ? { ok: true, type: DASHBOARD_FONT_TYPES.WOFF2, bytes: fakeImageBytes(FAKE_FONT_WOFF2) }
        : { ok: true, type: DASHBOARD_IMAGE_TYPES.PNG, bytes: fakeImageBytes() }
    },
  }
}
