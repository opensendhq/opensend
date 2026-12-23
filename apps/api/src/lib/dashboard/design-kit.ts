import {
  DASHBOARD_DESIGN_CODE_THEMES,
  DASHBOARD_DESIGN_KINDS,
} from '#api/constants/dashboard-design'
import { loadEmphasisBound } from '#api/lib/dashboard/design-markdown'
import type {
  DashboardDesignKit,
  DashboardDesignUsed,
} from '#api/types/interfaces/dashboard-design-kit'
import type { ComponentType } from 'react'

const partOf = (component: unknown): ComponentType<Record<string, unknown>> =>
  component as ComponentType<Record<string, unknown>>

const loadMarkdown = async (): Promise<ComponentType<Record<string, unknown>>> => {
  const [react, component, bounded] = await Promise.all([
    import('react'),
    import('@react-email/markdown'),
    loadEmphasisBound(),
  ])
  const Drawn = partOf(component.Markdown)
  return ({ children, ...props }) =>
    react.createElement(Drawn, props, bounded(String(children)))
}

export const loadDesignKit = async (used: DashboardDesignUsed): Promise<DashboardDesignKit> => {
  const [
    react,
    renderer,
    body,
    button,
    codeInline,
    column,
    container,
    head,
    heading,
    hr,
    html,
    img,
    link,
    preview,
    row,
    section,
    text,
  ] = await Promise.all([
    import('react'),
    import('@react-email/render'),
    import('@react-email/body'),
    import('@react-email/button'),
    import('@react-email/code-inline'),
    import('@react-email/column'),
    import('@react-email/container'),
    import('@react-email/head'),
    import('@react-email/heading'),
    import('@react-email/hr'),
    import('@react-email/html'),
    import('@react-email/img'),
    import('@react-email/link'),
    import('@react-email/preview'),
    import('@react-email/row'),
    import('@react-email/section'),
    import('@react-email/text'),
  ])
  const markdown = used.markdown ? await loadMarkdown() : null
  const code = used.code ? await import('@react-email/code-block') : null
  return {
    createElement: react.createElement,
    render: renderer.render,
    text: renderer.toPlainText,
    frame: {
      Html: partOf(html.Html),
      Head: partOf(head.Head),
      Body: partOf(body.Body),
      Preview: partOf(preview.Preview),
      Section: partOf(section.Section),
    },
    components: {
      [DASHBOARD_DESIGN_KINDS.SECTION]: partOf(section.Section),
      [DASHBOARD_DESIGN_KINDS.ROW]: partOf(row.Row),
      [DASHBOARD_DESIGN_KINDS.COLUMN]: partOf(column.Column),
      [DASHBOARD_DESIGN_KINDS.CONTAINER]: partOf(container.Container),
      [DASHBOARD_DESIGN_KINDS.TEXT]: partOf(text.Text),
      [DASHBOARD_DESIGN_KINDS.HEADING]: partOf(heading.Heading),
      [DASHBOARD_DESIGN_KINDS.BUTTON]: partOf(button.Button),
      [DASHBOARD_DESIGN_KINDS.LINK]: partOf(link.Link),
      [DASHBOARD_DESIGN_KINDS.IMG]: partOf(img.Img),
      [DASHBOARD_DESIGN_KINDS.HR]: partOf(hr.Hr),
      [DASHBOARD_DESIGN_KINDS.MARKDOWN]: markdown,
      [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: code ? partOf(code.CodeBlock) : null,
      [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: partOf(codeInline.CodeInline),
      [DASHBOARD_DESIGN_KINDS.HTML]: null,
    },
    themes: code
      ? {
          [DASHBOARD_DESIGN_CODE_THEMES.ONE_DARK]: code.oneDark,
          [DASHBOARD_DESIGN_CODE_THEMES.ONE_LIGHT]: code.oneLight,
          [DASHBOARD_DESIGN_CODE_THEMES.DRACULA]: code.dracula,
          [DASHBOARD_DESIGN_CODE_THEMES.NORD]: code.nord,
          [DASHBOARD_DESIGN_CODE_THEMES.VSC_DARK_PLUS]: code.vscDarkPlus,
          [DASHBOARD_DESIGN_CODE_THEMES.VS]: code.vs,
          [DASHBOARD_DESIGN_CODE_THEMES.GHCOLORS]: code.ghcolors,
          [DASHBOARD_DESIGN_CODE_THEMES.MATERIAL_LIGHT]: code.materialLight,
        }
      : null,
  }
}
