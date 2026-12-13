import { describe, expect, test } from 'bun:test'
import { SITE_SAMPLE_ZONE } from '@repo/app/constants/site'
import { dashboardMoment, pinSampleZone } from '@repo/app/lib/dashboard-format'

describe('a sample time on the site', () => {
  test('is drawn in the pinned zone, whatever zone the machine is in', () => {
    process.env.TZ = 'Asia/Tokyo'
    pinSampleZone(SITE_SAMPLE_ZONE)

    expect(SITE_SAMPLE_ZONE).toBe('UTC')
    expect(dashboardMoment('2026-11-27T09:28:00.000Z')).toBe('27 Nov 2026, 09:28')
    expect(dashboardMoment('2026-11-19T23:30:00.000Z')).toBe('19 Nov 2026, 23:30')
  })
})
