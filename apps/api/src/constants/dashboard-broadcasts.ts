import type { DashboardTopicOption } from '#api/types/interfaces/dashboard-people'

export const DASHBOARD_BROADCAST_CHUNK: number = 100

export const DASHBOARD_BROADCASTS_PER_TICK: number = 20

export const DASHBOARD_UNSUBSCRIBE_SLOT: string = '{{unsubscribe_url}}'

export const DASHBOARD_FIRST_NAME_SLOT: string = '{{first_name}}'

export const DASHBOARD_LAST_NAME_SLOT: string = '{{last_name}}'

export const DASHBOARD_EMAIL_SLOT: string = '{{email}}'

export const DASHBOARD_FIRST_NAME_KEY: string = 'first_name'

export const DASHBOARD_LAST_NAME_KEY: string = 'last_name'

export const DASHBOARD_EMAIL_KEY: string = 'email'

export const DASHBOARD_UNSUBSCRIBE_KEY: string = 'unsubscribe_url'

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

export const dashboardPreferencesPage = (
  title: string,
  message: string,
  accent: string,
  topics: readonly DashboardTopicOption[],
): string =>
  [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex">',
    `<title>${title}</title>`,
    '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;',
    'font-family:system-ui,sans-serif;background:#fff;color:#0a0a0b}',
    'main{max-width:420px;width:100%;padding:24px}h1{font-size:22px;margin:0 0 8px}',
    'p{font-size:14px;line-height:20px;color:#52525b;margin:0 0 20px}',
    'label{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid #e4e4e7;cursor:pointer}',
    'label:last-of-type{border-bottom:1px solid #e4e4e7}input{margin:3px 0 0;width:16px;height:16px}',
    'b{display:block;font-size:14px;font-weight:500}small{display:block;font-size:13px;line-height:18px;color:#71717a}',
    'div{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}',
    `button{font:inherit;font-size:14px;height:36px;padding:0 16px;border:0;border-radius:8px;background:${accent};color:#fff;cursor:pointer}`,
    'button.quiet{background:transparent;color:inherit;border:1px solid #d4d4d8}',
    '@media (prefers-color-scheme:dark){body{background:#0a0a0b;color:#fafafa}p,small{color:#a1a1aa}',
    'label,label:last-of-type{border-color:#27272a}button.quiet{border-color:#3f3f46}}',
    '</style></head><body><main>',
    `<h1>${title}</h1><p>${message}</p><form method="post">`,
    ...topics.map(
      (topic) =>
        `<label><input type="checkbox" name="${DASHBOARD_PREFERENCES_TOPIC_FIELD}" value="${topic.id}"${topic.on ? ' checked' : ''}><span><b>${topic.name}</b>${topic.description ? `<small>${topic.description}</small>` : ''}</span></label>`,
    ),
    `<div><button type="submit" name="${DASHBOARD_PREFERENCES_ACTION_FIELD}" value="${DASHBOARD_PREFERENCES_SAVE_VALUE}">${DASHBOARD_PREFERENCES_SAVE}</button>`,
    `<button type="submit" class="quiet" name="${DASHBOARD_PREFERENCES_ACTION_FIELD}" value="${DASHBOARD_PREFERENCES_ALL_VALUE}">${DASHBOARD_PREFERENCES_ALL}</button></div>`,
    '</form></main></body></html>',
  ].join('')

export const dashboardUnsubscribePage = (
  title: string,
  message: string,
  accent: string,
  button: string | null,
): string =>
  [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex">',
    `<title>${title}</title>`,
    '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;',
    'font-family:system-ui,sans-serif;background:#fff;color:#0a0a0b}',
    'main{max-width:380px;padding:24px;text-align:center}h1{font-size:22px;margin:0 0 8px}',
    'p{font-size:14px;line-height:20px;color:#52525b;margin:0 0 20px}',
    `button{font:inherit;font-size:14px;height:36px;padding:0 16px;border:0;border-radius:8px;background:${accent};color:#fff;cursor:pointer}`,
    '@media (prefers-color-scheme:dark){body{background:#0a0a0b;color:#fafafa}p{color:#a1a1aa}}',
    '</style></head><body><main>',
    `<h1>${title}</h1><p>${message}</p>`,
    button ? `<form method="post"><button type="submit">${button}</button></form>` : '',
    '</main></body></html>',
  ].join('')
