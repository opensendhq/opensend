import { DASHBOARD_IMAGE_TYPES } from '#api/constants/dashboard-images'
import { FAKE_IMAGE_PNG } from '#api/constants/fake-images'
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
      return reason === undefined
        ? { ok: true, type: DASHBOARD_IMAGE_TYPES.PNG, bytes: fakeImageBytes() }
        : { ok: false, reason }
    },
  }
}
