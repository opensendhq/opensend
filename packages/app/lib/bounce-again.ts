import { BOUNCE_AGAINS } from '@/constants/bounce-codes'
import {
  BOUNCE_ACCEPTED_CLASS,
  BOUNCE_ANSWER_KINDS,
  BOUNCE_DELAYED,
  BOUNCE_FINAL_CLASS,
  BOUNCE_GAVE_UP,
  BOUNCE_UNDEFINED_ENDING,
} from '@/constants/bounce-decoder'
import type { BounceFind, BounceRead } from '@/types/interfaces/bounce-decoder'
import type { BounceAgain } from '@/types/types/bounce-codes'

export const bounceClassOf = ({ reply, enhanced }: BounceFind): string =>
  (reply ?? enhanced ?? '').slice(0, 1)

export const bounceGaveUp = (text: string): boolean =>
  BOUNCE_GAVE_UP.test(text) && !BOUNCE_DELAYED.test(text)

export const bounceLasting = (
  { kind, main, codes, general }: BounceRead,
  text: string,
): boolean | null => {
  const [code = null] = codes
  const family = main ? bounceClassOf(main) : ''
  const isVague = !main?.reply && main?.enhanced?.endsWith(BOUNCE_UNDEFINED_ENDING)
  if (kind === BOUNCE_ANSWER_KINDS.NONE || family === BOUNCE_ACCEPTED_CLASS) return null
  if (family && !(isVague && code)) {
    return code?.reply.startsWith(family) ? code.lasting : family === BOUNCE_FINAL_CLASS
  }
  return BOUNCE_DELAYED.test(text) ? false : (code?.lasting ?? general?.lasting ?? true)
}

const ownAgains = ({ codes, general }: BounceRead): (BounceAgain | undefined)[] =>
  codes.length > 0 ? codes.map(({ again }) => again) : [general?.again]

export const bounceAgain = (read: BounceRead, text: string): BounceAgain | null => {
  const lasting = bounceLasting(read, text)
  if (lasting === null) return null
  const byClass = lasting ? BOUNCE_AGAINS.CHANGE : BOUNCE_AGAINS.LATER
  const [own, ...others] = ownAgains(read)
  const isHeld = BOUNCE_DELAYED.test(text)
  const isOver = bounceGaveUp(text) || (lasting && !isHeld)
  if (others.some((other) => (other ?? byClass) !== (own ?? byClass))) {
    return isOver ? null : BOUNCE_AGAINS.WAIT
  }
  if (own === BOUNCE_AGAINS.CHANGE || (own === BOUNCE_AGAINS.SIGN_IN && !isHeld)) return own
  return isOver ? (own ?? byClass) : BOUNCE_AGAINS.WAIT
}
