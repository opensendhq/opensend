import { PRODUCT_SLUG } from '@repo/api/constants/product-config'

export const SITE_INDEX_NOW_ORIGIN: string = 'https://api.indexnow.org'

export const SITE_INDEX_NOW_KEY: string = `${PRODUCT_SLUG}-index-now`

export const SITE_INDEX_NOW_FILE: string = `${SITE_INDEX_NOW_KEY}.txt`

export const SITE_INDEX_NOW_TYPE: string = 'application/json; charset=utf-8'

export const SITE_INDEX_NOW_MAX: number = 10_000

export const SITE_INDEX_NOW_WAIT_MS: number = 15_000
