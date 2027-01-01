import type { DashboardTrackedKinds } from '#api/types/interfaces/dashboard-tracking'

export const DASHBOARD_TRACKED_KINDS: DashboardTrackedKinds = {
  OPEN: 'open',
  LINK: 'link',
}

export const DASHBOARD_TRACKED_PURPOSE: string = 'tracked:'

export const DASHBOARD_TRACKED_SEPARATOR: string = '.'

export const DASHBOARD_TRACKED_SIGNATURE_LENGTH: number = 32

export const DASHBOARD_TRACKED_OPEN_PARTS: number = 3

export const DASHBOARD_TRACKED_LINK_PARTS: number = 4

export const DASHBOARD_TRACKED_LINKS_MAX: number = 100

export const DASHBOARD_TRACKED_LINK_MAX: number = 2_000

export const DASHBOARD_TRACKED_ADDED_MAX: number = 500_000

export const DASHBOARD_TRACKED_AGAIN_MS: number = 30_000

export const DASHBOARD_TRACKED_OPT_OUT: RegExp = /\bdata-(?:nm-)?no-track\b/i

export const DASHBOARD_TRACKED_WEB_URL: RegExp = /^https?:\/\/[^\s<>"']+$/i

export const DASHBOARD_TRACKED_ADDRESS_LABEL: RegExp =
  /^(?:https?:\/\/|www\.)\S+$|^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/\S*)?$/i

export const DASHBOARD_TRACKED_LABEL_MAX: number = 300

export const DASHBOARD_TRACKED_LABEL_HTML_MAX: number = 4_000

export const DASHBOARD_TRACKED_BODY_END: RegExp = /<\/body\s{0,64}>/gi

export const DASHBOARD_TRACKED_GIF: string =
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export const DASHBOARD_TRACKED_GIF_TYPE: string = 'image/gif'

export const DASHBOARD_TRACKED_NO_STORE: string =
  'no-store, no-cache, must-revalidate, private, max-age=0'

export const DASHBOARD_TRACKED_NO_REFERRER: string = 'no-referrer'

export const DASHBOARD_TRACKED_GONE: string = 'This link is not valid.'

export const DASHBOARD_TRACKED_GONE_TYPE: string = 'text/plain; charset=utf-8'

export const DASHBOARD_TRACKED_UNCOUNTED_METHOD: string = 'HEAD'

export const DASHBOARD_HTML_TAG_SCAN_MAX: number = 4_096

export const DASHBOARD_HTML_TAG_NAME: RegExp = /^[A-Za-z][A-Za-z0-9]*/

export const DASHBOARD_HTML_CLOSING_MARK: string = '/'

export const DASHBOARD_HTML_SPACES: string = ' \t\n\r\f'

export const DASHBOARD_HTML_QUOTES: string = '"\''

export const DASHBOARD_HTML_ASSIGN: string = '='

export const DASHBOARD_HTML_ANCHOR: string = 'a'

export const DASHBOARD_HTML_HREF: string = 'href'

export const DASHBOARD_BASE64_PLUS: RegExp = /\+/g

export const DASHBOARD_BASE64_SLASH: RegExp = /\//g

export const DASHBOARD_BASE64_PADDING: RegExp = /={1,2}$/

export const DASHBOARD_BASE64_URL_MINUS: RegExp = /-/g

export const DASHBOARD_BASE64_URL_LOW: RegExp = /_/g

export const dashboardTrackingPixel = (source: string): string =>
  `<img src="${source}" alt="" width="1" height="1" style="display:block;width:1px;height:1px;max-width:1px" />`
