import type { MetaDescriptor } from 'react-router'

export const BLOG_WORDS_PER_MINUTE: number = 238

export const BLOG_NEAR_POSTS: number = 4

export const BLOG_SOURCES_READ_ON: string = '2026-12-17'

export const BLOG_RESEND_INBOXES_READ_ON: string = '2026-12-28'

export const BLOG_DAY_START: string = 'T00:00:00Z'

export const BLOG_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
}

export const BLOG_TLDR_ID: string = 'in-short'

export const BLOG_REFERENCES_ID: string = 'sources'

export const BLOG_WORD_SPLIT: RegExp = /\s+/

export const BLOG_TEXT_TAGS: RegExp = /<\/?[a-zA-Z][a-zA-Z0-9]*>/g

export const BLOG_MINUTES_UNIT: string = 'M'

export const BLOG_DURATION_PREFIX: string = 'PT'

export const BLOG_SCHEMA_CONTEXT: string = 'https://schema.org'

export const BLOG_LANGUAGE: string = 'en'

export const BLOG_COVER_WIDTH: number = 1200

export const BLOG_COVER_HEIGHT: number = 630

export const BLOG_COVER_LARGE_SCALE: number = 2

export const BLOG_FEED_TYPE: string = 'application/rss+xml'

export const BLOG_ROBOTS: string = 'index, follow, max-image-preview:large'

export const BLOG_HIDDEN: MetaDescriptor = { name: 'robots', content: 'noindex' }

export const BLOG_CARD: string = 'summary_large_image'

export const BLOG_CARD_PLAIN: string = 'summary'

export const BLOG_ARTICLE: string = 'article'

export const BLOG_PROFILE: string = 'profile'

export const BLOG_WEBSITE: string = 'website'

export const BLOG_ALL_TOPICS: string = 'all'

export const BLOG_COLUMN_CLASS: string = 'mx-auto w-full max-w-[46rem]'

export const BLOG_ROWS_CLASS: string = 'bg-border @container grid gap-px'

export const BLOG_ROW_CLASS: string =
  'group hover:bg-card has-[h3_a:focus-visible]:bg-card relative grid gap-x-8 gap-y-5 p-6 transition-hover @lg:p-8 @2xl:grid-cols-[15rem_minmax(0,1fr)] @2xl:items-center @4xl:grid-cols-[18rem_minmax(0,1fr)] @4xl:gap-x-10 @4xl:p-10 @5xl:grid-cols-[18rem_minmax(0,1fr)_auto] @5xl:px-16'

export const BLOG_ROW_COVER_CLASS: string =
  'transition-hover @lg:max-w-[28rem] motion-safe:group-hover:-translate-y-0.5 group-hover:shadow-[4px_5px_0_0_var(--tone-edge)] group-has-[h3_a:focus-visible]:shadow-[4px_5px_0_0_var(--tone-edge)]'

export const BLOG_ROW_TOPIC_CLASS: string =
  'hover:text-foreground focus-visible:ring-ring relative z-10 rounded-sm no-underline outline-none transition-hover focus-visible:ring-2'

export const BLOG_ROW_TITLE_CLASS: string =
  'text-foreground no-underline outline-none after:absolute after:inset-0'

export const BLOG_AUTHOR_NAME_CLASS: string =
  'text-foreground decoration-border group-hover:decoration-foreground block text-sm font-medium underline underline-offset-4 transition-hover'

export const BLOG_TITLE_CLASS: string =
  'text-foreground text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.035em] text-balance'
