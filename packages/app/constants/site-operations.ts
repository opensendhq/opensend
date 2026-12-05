import { DOCS_CURL_BODY, DOCS_INDENT } from '@/constants/docs'

export const SITE_OPERATIONS_FLUSH_TABLE_CLASS: string = 'rounded-none border-0'

export const SITE_OPERATIONS_SAMPLES_CLASS: string =
  '[&_pre]:max-h-[13.5rem] [&_pre]:overflow-y-auto'

export const SITE_OPERATIONS_SAMPLES_TALL_CLASS: string =
  '[&_pre]:max-h-[18.5rem] [&_pre]:overflow-y-auto'

export const SITE_OPERATIONS_STEP_FIGURE_CLASS: string =
  'grid min-w-0 content-center lg:min-h-[33rem]'

export const SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS: string =
  'grid min-w-0 content-center lg:min-h-[37rem]'

export const SITE_OPERATIONS_STEP_FIGURE_SHORT_CLASS: string =
  'grid min-w-0 content-center lg:min-h-[17rem]'

export const SITE_OPERATIONS_PAIR_CLASS: string = 'grid min-w-0 gap-x-6 gap-y-8 lg:grid-cols-2'

export const SITE_OPERATIONS_HERO_WINDOW_CLASS: string =
  'shadow-overlay rounded-b-none border-b-0'

export const SITE_OPERATIONS_SHORT_METHODS_CLASS: string = '[&>div>div]:content-start'

export const SITE_OPERATIONS_LIST_FORMAT: Intl.ListFormatOptions = {
  style: 'long',
  type: 'conjunction',
}

export const siteOperationsBody = (snippet: string): string => {
  const body = DOCS_CURL_BODY.exec(snippet)?.[1]
  if (!body) return snippet
  try {
    return JSON.stringify(JSON.parse(body), null, DOCS_INDENT)
  } catch {
    return snippet
  }
}
