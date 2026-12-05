import type { DashboardDesignCodeFrame } from '@/types/interfaces/dashboard-design-panels'

export const DASHBOARD_DESIGN_CODE_FRAME: DashboardDesignCodeFrame = {
  css: '',
  html: null,
}

export const DASHBOARD_DESIGN_SECTION_CODE: string = 'Code'

export const DASHBOARD_DESIGN_CODE_LABEL: string = 'HTML'

export const DASHBOARD_DESIGN_CODE_HINT: string =
  'Sent as you write it. Put a variable in as {{NAME}}.'

export const DASHBOARD_DESIGN_CODE_EXPAND: string = 'Open the large editor'

export const DASHBOARD_DESIGN_CODE_DIALOG_TITLE: string = 'Custom code'

export const DASHBOARD_DESIGN_CODE_DIALOG_DESCRIPTION: string =
  'The preview shows this code alone, with the custom CSS of the email.'

export const DASHBOARD_DESIGN_CODE_APPLY: string = 'Apply'

export const DASHBOARD_DESIGN_CODE_CANCEL: string = 'Cancel'

export const DASHBOARD_DESIGN_CODE_PREVIEW: string = 'Preview'

export const DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY: string = 'Nothing to show yet'

export const DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY_HINT: string = 'Write code on the left.'

export const DASHBOARD_DESIGN_CODE_NEAR: number = 0.9

export const DASHBOARD_DESIGN_CODE_EDITOR_CLASS: string = 'bg-card h-60 rounded-lg border'

export const DASHBOARD_DESIGN_CODE_DIALOG_CLASS: string =
  'h-[min(46rem,calc(100dvh-4rem))] max-h-[min(46rem,calc(100dvh-4rem))] p-0 sm:max-w-6xl'

export const DASHBOARD_DESIGN_CODE_PANES_CLASS: string =
  'grid min-h-0 flex-1 grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1'

export const DASHBOARD_DESIGN_CODE_PANE_CLASS: string = 'flex min-h-0 min-w-0 flex-col'

export const DASHBOARD_DESIGN_CODE_PANE_BAR_CLASS: string =
  'text-muted-foreground flex h-9 shrink-0 items-center justify-between gap-2 border-b px-3 text-[11px] font-medium'

export const DASHBOARD_DESIGN_CODE_STYLE_OPEN: string = '<style>'

export const DASHBOARD_DESIGN_CODE_STYLE_CLOSE: string = '</style>'

export const DASHBOARD_DESIGN_CODE_TAGS: RegExp = /<[^>]*>/g

export const designCodeCount = (length: number, max: number): string =>
  `${length.toLocaleString()} of ${max.toLocaleString()} characters`

export const designCodeOver = (over: number): string =>
  `${over.toLocaleString()} characters over the limit. Shorten it and it is saved.`

export const DASHBOARD_DESIGN_SECTION_CSS: string = 'Custom CSS'

export const DASHBOARD_DESIGN_CSS_LABEL: string = 'CSS'

export const DASHBOARD_DESIGN_CSS_HINT: string =
  'Rules for the head of the email, for your class names and custom code.'

export const DASHBOARD_DESIGN_CSS_DIALOG_DESCRIPTION: string =
  'The preview shows the whole email with this CSS.'

export const designCssBanned = (word: string): string => `Custom CSS cannot contain ${word}.`

export const DASHBOARD_DESIGN_SECTION_DARK: string = 'Dark mode'

export const DASHBOARD_DESIGN_DARK_HINT: string =
  'Used by mail apps that follow the email in dark mode, such as Apple Mail.'

export const DASHBOARD_DESIGN_DARK_TEXT: string = 'Text'

export const DASHBOARD_DESIGN_DARK_BACKGROUND: string = 'Background'

export const DASHBOARD_DESIGN_DARK_BORDER: string = 'Border'
