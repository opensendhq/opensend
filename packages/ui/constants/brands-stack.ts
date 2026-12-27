import {
  siBetterauth,
  siBun,
  siCloudflareworkers,
  siCoolify,
  siDigitalocean,
  siFlydotio,
  siHetzner,
  siHono,
  siReactrouter,
  siSqlite,
} from 'simple-icons'
import type { Brand } from '#ui/types/types/docs'
import { brandOf } from '#ui/lib/brand'

export const BRAND_BETTER_AUTH_BLACK: string = '000000'

export const BRAND_FLY_PURPLE: string = '996BEC'

export const BRANDS_STACK: Record<string, Brand> = {
  bun: brandOf(siBun),
  hetzner: brandOf(siHetzner),
  digitalocean: brandOf(siDigitalocean),
  fly: brandOf(siFlydotio, BRAND_FLY_PURPLE),
  coolify: brandOf(siCoolify),
  hono: brandOf(siHono),
  'react-router': brandOf(siReactrouter),
  'better-auth': brandOf(siBetterauth, BRAND_BETTER_AUTH_BLACK),
  'cloudflare-workers': brandOf(siCloudflareworkers),
  sqlite: brandOf(siSqlite),
}
