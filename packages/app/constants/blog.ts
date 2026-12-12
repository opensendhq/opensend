import type { MetaDescriptor } from 'react-router'

export const BLOG_WORDS_PER_MINUTE: number = 238

export const BLOG_SOURCES_READ_ON: string = '2026-12-05'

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

export const BLOG_TEXT_TAGS: RegExp = /<\/?[a-zA-Z]+>/g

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

export const BLOG_COLUMN_CLASS: string = 'mx-auto w-full max-w-[46rem]'

export const BLOG_META_CLASS: string =
  'text-muted-foreground flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] leading-5'

export const BLOG_ROW_CLASS: string =
  'group hover:bg-card focus-visible:bg-card grid gap-x-10 gap-y-5 p-6 no-underline outline-none transition-hover sm:p-8 lg:grid-cols-[18rem_minmax(0,1fr)_auto] lg:items-center lg:px-16 lg:py-10'

export const BLOG_ROW_COVER_CLASS: string =
  'transition-hover sm:max-lg:max-w-[28rem] motion-safe:group-hover:-translate-y-0.5 group-hover:shadow-[4px_5px_0_0_var(--tone-edge)] group-focus-visible:shadow-[4px_5px_0_0_var(--tone-edge)]'

export const BLOG_TITLE_CLASS: string =
  'text-foreground text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.035em] text-balance'
