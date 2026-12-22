import {
  BLOG_HOURS_FORMAT,
  BLOG_MINUTES_FORMAT,
  BLOG_MINUTES_PER_HOUR,
  BLOG_PERCENT,
} from '@/constants/blog-data'
import { BLOG_EVERY_VALIDATOR, BLOG_VALIDATOR_ADDRESSES } from '@/constants/blog-data-validators'
import type { BlogTallyShareInput, BlogValidatorAddress } from '@/types/interfaces/blog-data'
import type { PixelTallyRow } from '@repo/ui/types/interfaces/pixel'
import type { BlogValidatorId } from '@/types/types/blog-data'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const blogTotal = (counts: number[]): number => counts.reduce((sum, count) => sum + count, 0)

export const blogPercent = (part: number, whole: number): string =>
  `${Math.round((part / whole) * BLOG_PERCENT)}%`

export const blogShareRow = ({
  id,
  label,
  part,
  whole,
  square = 1,
}: BlogTallyShareInput): PixelTallyRow => ({
  id,
  label,
  value: blogPercent(part, whole),
  count: Math.round(((part / whole) * BLOG_PERCENT) / square),
})

export const blogMinutes = (minutes: number): string =>
  minutes < BLOG_MINUTES_PER_HOUR
    ? new Intl.NumberFormat(getLocale(), BLOG_MINUTES_FORMAT).format(minutes)
    : new Intl.NumberFormat(getLocale(), BLOG_HOURS_FORMAT).format(minutes / BLOG_MINUTES_PER_HOUR)

export const blogValidatorAddresses = (ids: string[]): BlogValidatorAddress[] =>
  ids.flatMap((id) => BLOG_VALIDATOR_ADDRESSES.filter((entry) => entry.id === id))

export const blogValidatorsAccepting = (id: string): number =>
  blogTotal(blogValidatorAddresses([id]).map((entry) => entry.acceptedBy.length))

export const blogValidatorAcceptsAt = (validator: BlogValidatorId, id: string): boolean =>
  blogValidatorAddresses([id]).some((entry) => entry.acceptedBy.includes(validator))

export const blogValidatorsAgreed = (): BlogValidatorAddress[] =>
  BLOG_VALIDATOR_ADDRESSES.filter((entry) =>
    [0, BLOG_EVERY_VALIDATOR.length].includes(entry.acceptedBy.length),
  )

export const blogValidatorAccepts = (id: BlogValidatorId): number =>
  BLOG_VALIDATOR_ADDRESSES.filter((entry) => entry.acceptedBy.includes(id)).length
