import {
  STRIPE_MS_PER_SECOND,
  STRIPE_SIGNATURE_TIME,
  STRIPE_SIGNATURE_TOLERANCE_S,
  STRIPE_SIGNATURE_VERSION,
} from '#api/constants/stripe'
import { sameText, signedWith } from '#api/lib/dashboard/seal'

const partsOf = (header: string, name: string): string[] =>
  header.split(',').flatMap((part) => {
    const [key = '', value = ''] = part.trim().split('=')
    return key === name && value ? [value] : []
  })

export const stripeSigned = async (
  secret: string,
  raw: string,
  header: string,
  now: number,
): Promise<boolean> => {
  const [seconds = ''] = partsOf(header, STRIPE_SIGNATURE_TIME)
  const given = partsOf(header, STRIPE_SIGNATURE_VERSION)
  const drift = Math.abs(now / STRIPE_MS_PER_SECOND - Number(seconds))
  if (!seconds || given.length === 0 || !(drift <= STRIPE_SIGNATURE_TOLERANCE_S)) return false
  const expected = await signedWith(secret, `${seconds}.${raw}`)
  return expected !== '' && given.some((signature) => sameText(signature, expected))
}
