export const DASHBOARD_SITE_TEMPLATES_FILE: string = 'site-templates.generated.ts'

export const DASHBOARD_SITE_TEMPLATES_HEAD: string[] = [
  "import type { DashboardSiteTemplates } from '@repo/api/types/interfaces/dashboard-site-templates'",
  '',
  'export const SITE_TEMPLATES: DashboardSiteTemplates = ',
]

export const DASHBOARD_SITE_TEMPLATES_INDENT: number = 2

export const DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR: string = 'templates/preview'

export const DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX: string = '.html'

export const DASHBOARD_SITE_TEMPLATES_CODE_DIR: string = 'templates/code'

export const DASHBOARD_SITE_TEMPLATES_CODE_SUFFIX: string = '.json'

export const DASHBOARD_SITE_TEMPLATES_PICTURE: RegExp = /(<img\b[^>]*\bsrc=")[^"]*(")/g

export const DASHBOARD_SITE_TEMPLATES_PLACEHOLDER: string =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='320'><rect width='100%' height='100%' fill='%23e4e4e7'/></svg>"

export const DASHBOARD_SITE_TEMPLATES_HEAD_END: string = '</head>'

export const DASHBOARD_SITE_TEMPLATES_STILL_LINKS: string =
  '<style>a{pointer-events:none}</style>'
