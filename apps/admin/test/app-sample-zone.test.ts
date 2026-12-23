import { afterEach, describe, expect, setSystemTime, test } from 'bun:test'
import { SITE_AUDIENCES_CONTACT_FACTS } from '@repo/app/constants/site-audiences'
import { SITE_SAMPLE_ZONE } from '@repo/app/constants/site'
import { dashboardMoment } from '@repo/app/lib/dashboard-format'
import { pinSampleZone } from '@repo/app/lib/sample-zone'

describe('a sample day on the site', () => {
  afterEach(() => {
    setSystemTime()
  })

  test('is the same whatever day the page is opened on', () => {
    setSystemTime(new Date('2026-12-23T10:00:00.000Z'))
    const built = SITE_AUDIENCES_CONTACT_FACTS()
    setSystemTime(new Date('2027-02-14T10:00:00.000Z'))
    expect(SITE_AUDIENCES_CONTACT_FACTS()).toEqual(built)
  })
})

describe('a sample time on the site', () => {
  test('is drawn in the pinned zone, whatever zone the machine is in', () => {
    process.env.TZ = 'Asia/Tokyo'
    pinSampleZone(SITE_SAMPLE_ZONE)

    expect(SITE_SAMPLE_ZONE).toBe('UTC')
    expect(dashboardMoment('2026-11-27T09:28:00.000Z')).toBe('27 Nov 2026, 09:28')
    expect(dashboardMoment('2026-11-19T23:30:00.000Z')).toBe('19 Nov 2026, 23:30')
  })
})
