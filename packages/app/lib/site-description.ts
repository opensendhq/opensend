import {
  SITE_DESCRIPTION_MAX,
  SITE_DESCRIPTION_MORE,
  SITE_DESCRIPTION_SENTENCE_END,
  SITE_DESCRIPTION_SENTENCE_MIN,
  SITE_DESCRIPTION_SPACES,
  SITE_DESCRIPTION_TRAILING,
  SITE_DESCRIPTION_WORD_GAP,
} from '@/constants/site-description'

export const siteDescriptionWithin = (text: string): string => {
  const whole = text.replace(SITE_DESCRIPTION_SPACES, SITE_DESCRIPTION_WORD_GAP).trim()
  if (whole.length <= SITE_DESCRIPTION_MAX) return whole

  const sentence = whole
    .slice(0, SITE_DESCRIPTION_MAX + 1)
    .lastIndexOf(SITE_DESCRIPTION_SENTENCE_END)
  if (sentence >= SITE_DESCRIPTION_SENTENCE_MIN) return whole.slice(0, sentence + 1)

  const room = whole.slice(0, SITE_DESCRIPTION_MAX - SITE_DESCRIPTION_MORE.length)
  const words = room.slice(0, room.lastIndexOf(SITE_DESCRIPTION_WORD_GAP))
  return `${words.replace(SITE_DESCRIPTION_TRAILING, '')}${SITE_DESCRIPTION_MORE}`
}
