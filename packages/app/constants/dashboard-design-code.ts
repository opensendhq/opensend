import { getLocale } from '@repo/messages/paraglide/runtime'
import type { DashboardDesignCodeFrame } from '@/types/interfaces/dashboard-design-panels'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_DESIGN_CODE_FRAME: DashboardDesignCodeFrame = {
  css: '',
  html: null,
}

export const DASHBOARD_DESIGN_SECTION_CODE = (): string =>
  m['dashboard.designCode.designSectionCode']()

export const DASHBOARD_DESIGN_CODE_LABEL = (): string => m['dashboard.designCode.label']()

export const DASHBOARD_DESIGN_CODE_HINT = (): string => m['dashboard.designCode.hint']()

export const DASHBOARD_DESIGN_CODE_EXPAND = (): string => m['dashboard.designCode.expand']()

export const DASHBOARD_DESIGN_CODE_DIALOG_TITLE = (): string =>
  m['dashboard.designCode.dialogTitle']()

export const DASHBOARD_DESIGN_CODE_DIALOG_DESCRIPTION = (): string =>
  m['dashboard.designCode.dialogDescription']()

export const DASHBOARD_DESIGN_CODE_APPLY = (): string => m['dashboard.designCode.apply']()

export const DASHBOARD_DESIGN_CODE_CANCEL = (): string => m['common.actions.cancel']()

export const DASHBOARD_DESIGN_CODE_PREVIEW = (): string => m['dashboard.designCode.preview']()

export const DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY = (): string =>
  m['dashboard.designCode.previewEmpty']()

export const DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY_HINT = (): string =>
  m['dashboard.designCode.previewEmptyHint']()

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
  m['dashboard.designCode.designCodeCount']({
    length: length.toLocaleString(getLocale()),
    max: max.toLocaleString(getLocale()),
  })

export const designCodeOver = (over: number): string =>
  m['dashboard.designCode.designCodeOver']({ over: over.toLocaleString(getLocale()) })

export const DASHBOARD_DESIGN_SECTION_CSS = (): string =>
  m['dashboard.designCode.designSectionCss']()

export const DASHBOARD_DESIGN_CSS_LABEL = (): string => m['dashboard.designCode.designCssLabel']()

export const DASHBOARD_DESIGN_CSS_HINT = (): string => m['dashboard.designCode.designCssHint']()

export const DASHBOARD_DESIGN_CSS_DIALOG_DESCRIPTION = (): string =>
  m['dashboard.designCode.designCssDialogDescription']()

export const designCssBanned = (word: string): string =>
  m['dashboard.designCode.designCssBanned']({ word })

export const DASHBOARD_DESIGN_SECTION_DARK = (): string =>
  m['dashboard.designCode.designSectionDark']()

export const DASHBOARD_DESIGN_DARK_HINT = (): string => m['dashboard.designCode.designDarkHint']()

export const DASHBOARD_DESIGN_DARK_TEXT = (): string => m['dashboard.designCode.designDarkText']()

export const DASHBOARD_DESIGN_DARK_BACKGROUND = (): string =>
  m['dashboard.designCode.designDarkBackground']()

export const DASHBOARD_DESIGN_DARK_BORDER = (): string =>
  m['dashboard.designCode.designDarkBorder']()
