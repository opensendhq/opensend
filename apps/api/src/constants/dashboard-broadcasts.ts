import {
  DASHBOARD_UNSUBSCRIBE_REASON_LABELS,
  DASHBOARD_UNSUBSCRIBE_REASONS,
} from '#api/constants/dashboard-people'
import { valuesOf } from '#api/constants/sets'
import type {
  DashboardBroadcastProgress,
  DashboardUnsubscribePageRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardTopicOption,
  DashboardUnsubscribeLook,
} from '#api/types/interfaces/dashboard-people'

export const DASHBOARD_BROADCAST_NOT_STARTED: DashboardBroadcastProgress = {
  failed: 0,
  dueAt: null,
  after: null,
  going: [],
  aside: {},
  pausedReason: null,
  pausedDetail: '',
  failedDetail: '',
  unverifiedSince: null,
}

export const DASHBOARD_BROADCAST_CHUNK: number = 25

export const DASHBOARD_BROADCAST_LANES: number = 5

export const DASHBOARD_BROADCAST_PAGES: number = 5

export const DASHBOARD_BROADCAST_ASIDE_GROUPS: number = 10

export const DASHBOARD_BROADCAST_GIVE_UP_MS: number = 24 * 60 * 60 * 1000

export const DASHBOARD_BROADCAST_CHARS_AT_ONCE: number = 8_000_000

export const DASHBOARD_BROADCAST_ROUNDS_PER_TICK: number = 10

export const DASHBOARD_BROADCAST_ROUNDS_MS: number = 30_000

export const DASHBOARD_BROADCAST_ROOM_ROUNDS: number = 500

export const DASHBOARD_BROADCAST_LEASE_MS: number = 5 * 60 * 1000

export const DASHBOARD_BROADCAST_STANDING_LOOK_MS: number = 10 * 60 * 1000

export const DASHBOARD_BROADCAST_UNCONNECTED: string =
  'Sending is not connected on this server right now.'

export const DASHBOARD_BROADCAST_SENDER_GONE: string =
  'The domain of the sender is not verified in this workspace, so nothing could leave from it.'

export const DASHBOARD_BROADCAST_EMAIL_SALT: string = 'broadcast email\n'

export const DASHBOARD_UNSUBSCRIBE_SLOT: string = '{{unsubscribe_url}}'

export const DASHBOARD_FIRST_NAME_SLOT: string = '{{first_name}}'

export const DASHBOARD_LAST_NAME_SLOT: string = '{{last_name}}'

export const DASHBOARD_EMAIL_SLOT: string = '{{email}}'

export const DASHBOARD_FIRST_NAME_KEY: string = 'first_name'

export const DASHBOARD_LAST_NAME_KEY: string = 'last_name'

export const DASHBOARD_EMAIL_KEY: string = 'email'

export const DASHBOARD_UNSUBSCRIBE_KEY: string = 'unsubscribe_url'

export const DASHBOARD_BROADCAST_FILLED_KEYS: string[] = [
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
]

export const DASHBOARD_BODY_END: string = '</body>'

export const DASHBOARD_UNSUBSCRIBE_HEADER: string = 'List-Unsubscribe'

export const DASHBOARD_UNSUBSCRIBE_POST_HEADER: string = 'List-Unsubscribe-Post'

export const DASHBOARD_UNSUBSCRIBE_ONE_CLICK: string = 'List-Unsubscribe=One-Click'

export const DASHBOARD_UNSUBSCRIBE_PURPOSE: string = 'unsubscribe:'

export const DASHBOARD_UNSUBSCRIBE_SEPARATOR: string = '.'

export const DASHBOARD_UNSUBSCRIBE_SIGNATURE_LENGTH: number = 32

export const DASHBOARD_UNSUBSCRIBE_LABEL: string = 'Unsubscribe'

export const DASHBOARD_UNSUBSCRIBE_ASK_TITLE: string = 'Unsubscribe from this list?'

export const DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE: string =
  'You will stop getting emails from this list.'

export const DASHBOARD_UNSUBSCRIBE_GONE_TITLE: string = 'This link is not valid any more'

export const DASHBOARD_UNSUBSCRIBE_GONE_MESSAGE: string =
  'Ask the sender to remove you, or use the link in a newer email.'

export const DASHBOARD_HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export const DASHBOARD_HTML_UNSAFE: RegExp = /[&<>"']/g

export const dashboardUnsubscribeFooterHtml = (link: string): string =>
  `<p style="font-size:12px;color:#6b7280"><a href="${link}">${DASHBOARD_UNSUBSCRIBE_LABEL}</a></p>`

export const dashboardUnsubscribeFooterText = (link: string): string =>
  `\n\n${DASHBOARD_UNSUBSCRIBE_LABEL}: ${link}`

export const DASHBOARD_PREFERENCES_TITLE: string = 'Choose what you get'

export const DASHBOARD_PREFERENCES_MESSAGE: string = 'Untick what you do not want any more.'

export const DASHBOARD_PREFERENCES_SAVE: string = 'Save'

export const DASHBOARD_PREFERENCES_ALL: string = 'Unsubscribe from everything'

export const DASHBOARD_PREFERENCES_SAVED_TITLE: string = 'Saved'

export const DASHBOARD_PREFERENCES_SAVED_MESSAGE: string = 'You get what you chose from now on.'

export const DASHBOARD_TOPIC_LEFT_TITLE: string = 'Done'

export const DASHBOARD_PREFERENCES_ACTION_FIELD: string = 'action'

export const DASHBOARD_PREFERENCES_TOPIC_FIELD: string = 'topic'

export const DASHBOARD_PREFERENCES_SAVE_VALUE: string = 'save'

export const DASHBOARD_PREFERENCES_ALL_VALUE: string = 'all'

export const DASHBOARD_UNSUBSCRIBE_TOPIC_PARTS: number = 4

export const dashboardTopicLeftMessage = (name: string): string =>
  `You will not get ${name} from us any more.`

export const DASHBOARD_UNSUBSCRIBE_REASON_FIELD: string = 'reason'

export const DASHBOARD_UNSUBSCRIBE_REASON_VALUE: string = 'reason'

export const DASHBOARD_UNSUBSCRIBE_AGAIN_VALUE: string = 'subscribe'

export const DASHBOARD_UNSUBSCRIBE_REASON_QUESTION: string = 'Why did you unsubscribe?'

export const DASHBOARD_UNSUBSCRIBE_REASON_SEND: string = 'Send'

export const DASHBOARD_UNSUBSCRIBE_THANKS_TITLE: string = 'Thanks for telling us'

export const DASHBOARD_UNSUBSCRIBE_THANKS_MESSAGE: string = 'You stay unsubscribed.'

export const DASHBOARD_RESUBSCRIBED_TITLE: string = 'You are subscribed again'

export const DASHBOARD_RESUBSCRIBED_MESSAGE: string = 'You will get emails from this list again.'

export const DASHBOARD_UNSUBSCRIBE_LOGO_EDGE: number = 40

export const DASHBOARD_UNSUBSCRIBE_LIST_CLASS: string = 'list'

export const dashboardUnsubscribeFooter = (name: string): string => `Sent by ${name}`

export const DASHBOARD_UNSUBSCRIBE_STYLE: string =
  'body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
  'font-family:system-ui,sans-serif;background:#fff;color:#0a0a0b}' +
  'main{box-sizing:border-box;width:100%;max-width:380px;padding:24px;text-align:center}' +
  'main.list{max-width:420px;text-align:left}' +
  'header{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 20px;' +
  'font-size:14px;font-weight:600}main.list header{justify-content:flex-start}' +
  'header img{width:40px;height:40px;border-radius:10px;object-fit:cover}' +
  'h1{font-size:22px;margin:0 0 8px}p{font-size:14px;line-height:20px;color:#52525b;margin:0 0 20px}' +
  'form{margin:0 0 12px}fieldset{border:0;margin:0 0 12px;padding:0;text-align:left}' +
  'legend{font-size:14px;font-weight:500;margin:0 0 8px;padding:0}' +
  'label{display:flex;gap:12px;cursor:pointer}' +
  'label.reason{align-items:center;padding:8px 12px;margin:0 0 6px;border:1px solid #e4e4e7;' +
  'border-radius:8px;font-size:14px}label.reason input{margin:0}' +
  'label.topic{align-items:flex-start;padding:12px 0;border-top:1px solid #e4e4e7}' +
  'label.topic:last-of-type{border-bottom:1px solid #e4e4e7}' +
  'label.topic input{margin:3px 0 0;width:16px;height:16px}' +
  'b{display:block;font-size:14px;font-weight:500}' +
  'small{display:block;font-size:13px;line-height:18px;color:#71717a}' +
  '.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}' +
  'button{font:inherit;font-size:14px;height:36px;padding:0 16px;border:0;border-radius:8px;' +
  'color:#fff;cursor:pointer}button.quiet{background:transparent;color:inherit;border:1px solid #d4d4d8}' +
  'footer{margin-top:24px;font-size:12px;line-height:16px;color:#71717a}' +
  '@media (prefers-color-scheme:dark){body{background:#0a0a0b;color:#fafafa}' +
  'p,small,footer{color:#a1a1aa}label.reason,label.topic,label.topic:last-of-type{border-color:#27272a}' +
  'button{box-shadow:inset 0 0 0 1px #3f3f46}button.quiet{border-color:#3f3f46;box-shadow:none}}'

export const dashboardUnsubscribeAccentStyle = (accent: string): string =>
  `button{background:${accent}}input{accent-color:${accent}}label.reason:has(input:checked){border-color:${accent}}`

const unsubscribeHeader = (look: DashboardUnsubscribeLook): string =>
  look.showLogo && look.name
    ? `<header>${look.picture ? `<img src="${look.picture}" alt="" width="${DASHBOARD_UNSUBSCRIBE_LOGO_EDGE}" height="${DASHBOARD_UNSUBSCRIBE_LOGO_EDGE}">` : ''}<span>${look.name}</span></header>`
    : ''

const unsubscribeDocument = (
  look: DashboardUnsubscribeLook,
  title: string,
  message: string,
  content: string,
  layout: string,
): string =>
  [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex">',
    `<title>${title}</title>`,
    `<style>${DASHBOARD_UNSUBSCRIBE_STYLE}${dashboardUnsubscribeAccentStyle(look.accent)}</style>`,
    `</head><body><main${layout ? ` class="${layout}"` : ''}>`,
    unsubscribeHeader(look),
    `<h1>${title}</h1>`,
    message ? `<p>${message}</p>` : '',
    content,
    look.name ? `<footer>${dashboardUnsubscribeFooter(look.name)}</footer>` : '',
    '</main></body></html>',
  ].join('')

export const dashboardUnsubscribePage = (
  look: DashboardUnsubscribeLook,
  title: string,
  message: string,
  content: string,
): string => unsubscribeDocument(look, title, message, content, '')

export const dashboardUnsubscribeAction = (label: string, action: string): string =>
  `<form method="post"><button type="submit"${action ? ` name="${DASHBOARD_PREFERENCES_ACTION_FIELD}" value="${action}"` : ''}>${label}</button></form>`

export const dashboardUnsubscribeReasonForm = (): string =>
  [
    '<form method="post"><fieldset>',
    `<legend>${DASHBOARD_UNSUBSCRIBE_REASON_QUESTION}</legend>`,
    ...valuesOf(DASHBOARD_UNSUBSCRIBE_REASONS).map(
      (reason) =>
        `<label class="reason"><input type="radio" name="${DASHBOARD_UNSUBSCRIBE_REASON_FIELD}" value="${reason}" required><span>${DASHBOARD_UNSUBSCRIBE_REASON_LABELS[reason]}</span></label>`,
    ),
    `</fieldset><button type="submit" name="${DASHBOARD_PREFERENCES_ACTION_FIELD}" value="${DASHBOARD_UNSUBSCRIBE_REASON_VALUE}">${DASHBOARD_UNSUBSCRIBE_REASON_SEND}</button></form>`,
  ].join('')

export const dashboardUnsubscribeAgain = (button: string): string =>
  button ? dashboardUnsubscribeAction(button, DASHBOARD_UNSUBSCRIBE_AGAIN_VALUE) : ''

export const dashboardUnsubscribeDone = (page: DashboardUnsubscribePageRow): string =>
  `${page.askReason ? dashboardUnsubscribeReasonForm() : ''}${dashboardUnsubscribeAgain(page.button)}`

export const dashboardPreferencesPage = (
  look: DashboardUnsubscribeLook,
  title: string,
  message: string,
  topics: readonly DashboardTopicOption[],
): string =>
  unsubscribeDocument(
    look,
    title,
    message,
    [
      '<form method="post">',
      ...topics.map(
        (topic) =>
          `<label class="topic"><input type="checkbox" name="${DASHBOARD_PREFERENCES_TOPIC_FIELD}" value="${topic.id}"${topic.on ? ' checked' : ''}><span><b>${topic.name}</b>${topic.description ? `<small>${topic.description}</small>` : ''}</span></label>`,
      ),
      `<div class="actions"><button type="submit" name="${DASHBOARD_PREFERENCES_ACTION_FIELD}" value="${DASHBOARD_PREFERENCES_SAVE_VALUE}">${DASHBOARD_PREFERENCES_SAVE}</button>`,
      `<button type="submit" class="quiet" name="${DASHBOARD_PREFERENCES_ACTION_FIELD}" value="${DASHBOARD_PREFERENCES_ALL_VALUE}">${DASHBOARD_PREFERENCES_ALL}</button></div>`,
      '</form>',
    ].join(''),
    DASHBOARD_UNSUBSCRIBE_LIST_CLASS,
  )
