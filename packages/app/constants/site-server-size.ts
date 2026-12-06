import type {
  SiteServerMeasure,
  SiteServerSizes,
} from '@/types/interfaces/site-self-host'

export const SITE_SERVER_SIZES: SiteServerSizes = {
  SMALLEST: { cpus: 1, memoryGb: 1, diskGb: 20 },
  RECOMMENDED: { cpus: 2, memoryGb: 2, diskGb: 40 },
}

export const SITE_SERVER_MEASURE: SiteServerMeasure = {
  day: '2026-12-06',
  idleMb: 172,
  peakMb: 228,
  parallel: 8,
  emailsPerSecond: 969,
  emailBytes: 4917,
  contactBytes: 1450,
}

export const SITE_BYTES_PER_GIGABYTE: number = 1_000_000_000

export const SITE_SERVER_MILLION: number = 1_000_000

export const SITE_SERVER_TENTHS: number = 10

export const siteGigabytesPerMillion = (bytes: number): number =>
  Math.round(((bytes * SITE_SERVER_MILLION) / SITE_BYTES_PER_GIGABYTE) * SITE_SERVER_TENTHS) /
  SITE_SERVER_TENTHS
