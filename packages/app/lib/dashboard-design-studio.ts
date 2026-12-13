import {
  DASHBOARD_DESIGN_CSS_IMPORTS,
  DASHBOARD_DESIGN_STARTER_BUTTON,
  DASHBOARD_DESIGN_STARTER_BUTTON_DARK,
  DASHBOARD_DESIGN_STARTER_HEADING,
  DASHBOARD_DESIGN_STARTER_HEADING_STYLE,
  DASHBOARD_DESIGN_STARTER_PAGE,
  DASHBOARD_DESIGN_STARTER_PAGE_DARK,
  DASHBOARD_DESIGN_STARTER_SECTION,
  DASHBOARD_DESIGN_STARTER_SECTION_DARK,
  DASHBOARD_DESIGN_STARTER_TEXT,
  DASHBOARD_DESIGN_STARTER_TEXT_STYLE,
  DASHBOARD_DESIGN_TO_BLOCKS_DONE_DETAIL,
  DASHBOARD_DESIGN_TO_BLOCKS_DONE_TITLE,
  DASHBOARD_DESIGN_TO_HTML_DONE_DETAIL,
} from '@/constants/dashboard-design-studio'
import { designNewBlock } from '@/lib/dashboard-design'
import { unwrapBodyTable } from '@/lib/dashboard-design-body-wrapper'
import type { DashboardDesignConvertCopy } from '@/types/interfaces/dashboard-design'
import {
  DASHBOARD_DESIGN_CSS_MAX,
  DASHBOARD_DESIGN_KINDS,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesign } from '@repo/api/types/interfaces/dashboard-design'
import { toast } from '@repo/ui/lib/toast'

export const designStarter = (
  heading: string = DASHBOARD_DESIGN_STARTER_HEADING(),
): DashboardDesign => ({
  style: { ...DASHBOARD_DESIGN_STARTER_PAGE },
  dark: { ...DASHBOARD_DESIGN_STARTER_PAGE_DARK },
  body: [
    {
      ...designNewBlock(DASHBOARD_DESIGN_KINDS.SECTION),
      style: { ...DASHBOARD_DESIGN_STARTER_SECTION },
      dark: { ...DASHBOARD_DESIGN_STARTER_SECTION_DARK },
      children: [
        {
          ...designNewBlock(DASHBOARD_DESIGN_KINDS.HEADING),
          text: heading,
          style: { ...DASHBOARD_DESIGN_STARTER_HEADING_STYLE },
        },
        {
          ...designNewBlock(DASHBOARD_DESIGN_KINDS.TEXT),
          text: DASHBOARD_DESIGN_STARTER_TEXT(),
          style: { ...DASHBOARD_DESIGN_STARTER_TEXT_STYLE },
        },
        {
          ...designNewBlock(DASHBOARD_DESIGN_KINDS.BUTTON),
          text: DASHBOARD_DESIGN_STARTER_BUTTON(),
          dark: { ...DASHBOARD_DESIGN_STARTER_BUTTON_DARK },
        },
      ],
    },
  ],
})

export const designFromHtml = (html: string, heading?: string): DashboardDesign => {
  if (html.trim() === '') return designStarter(heading)
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const sheets = [...parsed.querySelectorAll('style')]
  const css = sheets
    .map((sheet) => sheet.textContent ?? '')
    .join('\n')
    .replace(DASHBOARD_DESIGN_CSS_IMPORTS, '')
    .trim()
  const lifted = css.length <= DASHBOARD_DESIGN_CSS_MAX
  if (lifted) for (const sheet of sheets) sheet.remove()
  unwrapBodyTable(parsed.body)
  const kept = lifted ? '' : [...parsed.head.querySelectorAll('style')].map((sheet) => sheet.outerHTML).join('\n')
  const code = `${kept}${parsed.body.innerHTML}`.trim()
  if (code === '') return designStarter(heading)
  const ground = parsed.body.getAttribute('bgcolor') || parsed.body.style.backgroundColor
  return {
    ...(ground ? { style: { backgroundColor: ground } } : {}),
    ...(lifted && css ? { css } : {}),
    body: [{ ...designNewBlock(DASHBOARD_DESIGN_KINDS.HTML), text: code }],
  }
}

export const designTurnedToast = (
  design: DashboardDesign | null,
  copy: DashboardDesignConvertCopy,
): void => {
  toast.success(design ? DASHBOARD_DESIGN_TO_BLOCKS_DONE_TITLE() : copy.toHtmlDoneTitle(), {
    description: design
      ? DASHBOARD_DESIGN_TO_BLOCKS_DONE_DETAIL()
      : DASHBOARD_DESIGN_TO_HTML_DONE_DETAIL(),
  })
}
