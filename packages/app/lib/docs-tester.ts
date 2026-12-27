import {
  DOCS_BEARER,
  DOCS_CURL_BODY,
  DOCS_CURL_BREAK,
  DOCS_CURL_URL,
  DOCS_FIELD_PLACES,
  DOCS_INDENT,
  DOCS_KEY_ENV,
  DOCS_METHOD_GET,
  DOCS_PATH_SEPARATOR,
  DOCS_PATH_SLOT,
  DOCS_QUERY_MARK,
  DOCS_SHELL_QUOTE,
  DOCS_SHELL_QUOTE_ESCAPED,
  DOCS_TESTER_AUTHS,
} from '@/constants/docs'
import { docsFieldGroups, docsPathSlots } from '@/lib/docs'
import type {
  DocsTesterAnswer,
  DocsTesterDraft,
  DocsTesterRequest,
  DocsTesterSample,
  DocsTesterShown,
} from '@/types/interfaces/docs'
import type { DocsTesterAuth } from '@/types/types/docs'
import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_REQUEST_ID_HEADER,
  DASHBOARD_WORKSPACE_HEADER,
} from '@repo/api/constants/dashboard'
import type {
  DashboardDocsMethod,
  DashboardDocsSample,
} from '@repo/api/types/interfaces/dashboard-docs'
import { chosenWorkspace } from '@repo/client/lib/dashboard-workspace'

export const docsTesterSample = (method: DashboardDocsSample): DocsTesterSample => {
  const address = method.example.curl.match(DOCS_CURL_URL)?.[1] ?? method.path
  const [pathname = '', search = ''] = address.split(DOCS_QUERY_MARK)
  const actual = pathname.split(DOCS_PATH_SEPARATOR)
  const path = Object.fromEntries(
    method.path.split(DOCS_PATH_SEPARATOR).flatMap((segment, index) => {
      const [slot] = docsPathSlots(segment)
      return slot ? [[slot, decodeURIComponent(actual[index] ?? '')]] : []
    }),
  )
  return {
    path,
    query: Object.fromEntries(new URLSearchParams(search)),
    body: method.example.curl.match(DOCS_CURL_BODY)?.[1] ?? '',
  }
}

export const docsTesterDraft = (sample: DocsTesterSample): DocsTesterDraft => ({
  path: {},
  query: {},
  body: sample.body,
})

export const docsTesterHasBody = (method: DashboardDocsMethod): boolean =>
  docsFieldGroups(method).some((group) => group.place === DOCS_FIELD_PLACES.BODY)

export const docsTesterMissing = (method: DashboardDocsMethod, draft: DocsTesterDraft): string[] =>
  docsPathSlots(method.path).filter((slot) => !draft.path[slot]?.trim())

export const docsTesterBodyValid = (body: string): boolean => {
  if (!body.trim()) return true
  try {
    const parsed: unknown = JSON.parse(body)
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
  } catch {
    return false
  }
}

export const docsTesterRequest = (
  base: string,
  method: DashboardDocsMethod,
  draft: DocsTesterDraft,
): DocsTesterRequest => {
  const path = method.path.replace(DOCS_PATH_SLOT, (slot: string, name: string) => {
    const value = draft.path[name]?.trim()
    return value ? encodeURIComponent(value) : slot
  })
  const query = new URLSearchParams(
    Object.entries(draft.query)
      .map(([name, value]) => [name, value.trim()])
      .filter(([, value]) => value !== ''),
  ).toString()
  return {
    verb: method.verb,
    url: `${base}${path}${query ? `${DOCS_QUERY_MARK}${query}` : ''}`,
    body: docsTesterHasBody(method) && draft.body.trim() ? draft.body : null,
  }
}

export const docsTesterCurl = (request: DocsTesterRequest): string =>
  [
    `curl${request.verb === DOCS_METHOD_GET ? '' : ` -X ${request.verb}`} "${request.url}"`,
    `-H "Authorization: ${DOCS_BEARER} $${DOCS_KEY_ENV}"`,
    ...(request.body === null
      ? []
      : [
          `-H "Content-Type: ${DASHBOARD_JSON_TYPE}"`,
          `-d '${request.body.replaceAll(DOCS_SHELL_QUOTE, DOCS_SHELL_QUOTE_ESCAPED)}'`,
        ]),
  ].join(DOCS_CURL_BREAK)

const shown = (text: string): DocsTesterShown => {
  try {
    return { body: JSON.stringify(JSON.parse(text), null, DOCS_INDENT), json: true }
  } catch {
    return { body: text, json: false }
  }
}

export const docsTesterSend = async (
  request: DocsTesterRequest,
  auth: DocsTesterAuth,
  key: string,
  signal: AbortSignal,
): Promise<DocsTesterAnswer> => {
  const session = auth === DOCS_TESTER_AUTHS.SESSION
  const workspace = session ? chosenWorkspace() : null
  const headers: Record<string, string> = {
    ...(session ? {} : { [DASHBOARD_AUTHORIZATION_HEADER]: `${DOCS_BEARER} ${key.trim()}` }),
    ...(workspace ? { [DASHBOARD_WORKSPACE_HEADER]: workspace } : {}),
    ...(request.body === null ? {} : { [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_JSON_TYPE }),
  }
  const started = performance.now()
  const answer = await fetch(request.url, {
    method: request.verb,
    headers,
    body: request.body ?? undefined,
    credentials: session ? 'include' : 'omit',
    signal,
  })
  const text = await answer.text()
  return {
    status: answer.status,
    statusText: answer.statusText,
    durationMs: Math.round(performance.now() - started),
    requestId: answer.headers.get(DASHBOARD_REQUEST_ID_HEADER),
    ...shown(text),
  }
}
