import { BLOG_DATE_FORMAT, BLOG_DAY_START } from '@/constants/blog'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const siteLegalDay = (day: string): string =>
  new Intl.DateTimeFormat(getLocale(), BLOG_DATE_FORMAT).format(new Date(`${day}${BLOG_DAY_START}`))
