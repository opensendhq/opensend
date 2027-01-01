import { TEMPLATE_SHOTS_DIGEST, TEMPLATE_SHOTS_DIGEST_LENGTH } from '@/constants/scripts'
import { createHash } from 'node:crypto'

export const templateShotDigest = (preview: string): string =>
  createHash(TEMPLATE_SHOTS_DIGEST)
    .update(preview)
    .digest('hex')
    .slice(0, TEMPLATE_SHOTS_DIGEST_LENGTH)
