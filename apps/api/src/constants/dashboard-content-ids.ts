export const DASHBOARD_CONTENT_ID_MAX: number = 128

export const DASHBOARD_CONTENT_ID: RegExp = /^[A-Za-z0-9._+=$@-]+$/

export const DASHBOARD_CONTENT_ID_CHARACTER: RegExp = /^[A-Za-z0-9._+=$@-]$/

export const DASHBOARD_CONTENT_ID_FILLER: string = '-'

export const DASHBOARD_CONTENT_ID_BRACKETS: RegExp = /^<|>$/g

export const DASHBOARD_CONTENT_ID_PREFIX: RegExp = /^cid:/i

export const DASHBOARD_CID_SCHEME: string = 'cid:'

export const DASHBOARD_CID_NAME_CHARACTER: RegExp = /[\w.@%+=~!$*/:-]/

export const DASHBOARD_CONTENT_ID_FIELD: string = 'contentId'

export const DASHBOARD_CONTENT_ID_SHAPE: string = `contentId takes 1 to ${DASHBOARD_CONTENT_ID_MAX} letters, digits and the characters . _ - + = $ @, the way the HTML names the file after cid:, with no angle brackets.`

export const dashboardContentIdTaken = (first: number): string =>
  `contentId is already on attachments.${first}. Each file an email shows in place needs a content id of its own.`
