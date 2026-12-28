import {
  ACTIVITY_ARIA_CHECKED,
  ACTIVITY_ARIA_LABEL,
  ACTIVITY_ARIA_LABELLED_BY,
  ACTIVITY_ARIA_SELECTED,
  ACTIVITY_BUTTON_TYPES,
  ACTIVITY_CHECKED_TYPES,
  ACTIVITY_CLICKABLE,
  ACTIVITY_COOKIE_EQUALS,
  ACTIVITY_COOKIE_SPLIT,
  ACTIVITY_FIELDS,
  ACTIVITY_FLUSH_AT,
  ACTIVITY_FLUSH_MS,
  ACTIVITY_HIDDEN_VISIBILITY,
  ACTIVITY_HREF_ATTRIBUTE,
  ACTIVITY_KEY_SUFFIX,
  ACTIVITY_NAME_ATTRIBUTE,
  ACTIVITY_PRIVATE,
  ACTIVITY_ROLE_ATTRIBUTE,
  ACTIVITY_SPACE,
  ACTIVITY_SPACES,
  ACTIVITY_TITLE_ATTRIBUTE,
  ACTIVITY_TRUE,
  ACTIVITY_TYPE_ATTRIBUTE,
} from '@/constants/activity-tracker'
import { isInPrivate, openTextOf } from '@/lib/activity-label'
import { tabIdOf, viewIdOf } from '@/lib/page-ids'
import type { ActivitySnapshot } from '@/types/interfaces/activity-tracker'
import {
  DASHBOARD_ACTIVITY_FIELDS_MAX,
  DASHBOARD_ACTIVITY_ID_MAX,
  DASHBOARD_ACTIVITY_KINDS,
  DASHBOARD_ACTIVITY_LABEL_MAX,
  DASHBOARD_ACTIVITY_MODIFIERS,
  DASHBOARD_ACTIVITY_POSITION_MAX,
} from '@repo/api/constants/dashboard-activity'
import { DASHBOARD_SIGNED_IN_COOKIE } from '@repo/api/constants/dashboard-auth'
import { DASHBOARD_VISIT_SEARCH_MAX } from '@repo/api/constants/dashboard-visits'
import type {
  DashboardActivityEventInput,
  DashboardActivityTargetInput,
} from '@repo/api/types/interfaces/dashboard-activity'
import { sendActivity } from '@repo/client/lib/activity'
import { chosenWorkspace } from '@repo/client/lib/dashboard-workspace'

const queue: DashboardActivityEventInput[] = []

let sequence = 0

let timer: number | null = null

const textOf = (value: string | null | undefined, max: number): string | undefined => {
  const text = (value ?? '').replace(ACTIVITY_SPACES, ACTIVITY_SPACE).trim()
  return text ? text.slice(0, max) : undefined
}

const signedIn = (): boolean =>
  document.cookie
    .split(ACTIVITY_COOKIE_SPLIT)
    .some((pair) => pair.trim().startsWith(`${DASHBOARD_SIGNED_IN_COOKIE}${ACTIVITY_COOKIE_EQUALS}`))

const here = (): ActivitySnapshot => ({
  at: Date.now(),
  path: window.location.pathname.slice(0, DASHBOARD_VISIT_SEARCH_MAX),
  query: window.location.search.slice(0, DASHBOARD_VISIT_SEARCH_MAX),
  title: document.title.slice(0, DASHBOARD_VISIT_SEARCH_MAX),
  viewId: viewIdOf(),
  tabId: tabIdOf(),
})

const flush = (): void => {
  if (timer !== null) window.clearTimeout(timer)
  timer = null
  while (queue.length) {
    const events = queue.splice(0, ACTIVITY_FLUSH_AT)
    const workspaceId = chosenWorkspace()
    sendActivity({ events, ...(workspaceId ? { workspaceId } : {}) })
  }
}

const queued = (event: DashboardActivityEventInput): void => {
  sequence += 1
  queue.push({ ...event, sequence })
  if (queue.length >= ACTIVITY_FLUSH_AT) flush()
  else timer ??= window.setTimeout(flush, ACTIVITY_FLUSH_MS)
}

const shownTextOf = (element: Element): string | null => {
  if (element.querySelector(ACTIVITY_PRIVATE)) return openTextOf(element)
  return element instanceof HTMLElement ? element.innerText : element.textContent
}

const labelOf = (element: Element): string | undefined => {
  if (isInPrivate(element)) return undefined
  const named =
    element.getAttribute(ACTIVITY_ARIA_LABEL) ?? element.getAttribute(ACTIVITY_TITLE_ATTRIBUTE)
  if (named) return textOf(named, DASHBOARD_ACTIVITY_LABEL_MAX)
  const [by = ''] = (element.getAttribute(ACTIVITY_ARIA_LABELLED_BY) ?? '').split(ACTIVITY_SPACE)
  const label = by ? document.getElementById(by) : null
  const labelled = label && shownTextOf(label)
  if (labelled) return textOf(labelled, DASHBOARD_ACTIVITY_LABEL_MAX)
  if (element instanceof HTMLInputElement) {
    const shown = ACTIVITY_BUTTON_TYPES.includes(element.type)
      ? element.value
      : (element.labels?.[0]?.textContent ?? element.name)
    return textOf(shown, DASHBOARD_ACTIVITY_LABEL_MAX)
  }
  return textOf(shownTextOf(element), DASHBOARD_ACTIVITY_LABEL_MAX)
}

const checkedOf = (element: Element): boolean | undefined => {
  if (element instanceof HTMLInputElement && ACTIVITY_CHECKED_TYPES.includes(element.type)) {
    return element.checked
  }
  const marked =
    element.getAttribute(ACTIVITY_ARIA_CHECKED) ?? element.getAttribute(ACTIVITY_ARIA_SELECTED)
  return marked === null ? undefined : marked === ACTIVITY_TRUE
}

const positionOf = (value: number): number =>
  Math.max(-DASHBOARD_ACTIVITY_POSITION_MAX, Math.min(DASHBOARD_ACTIVITY_POSITION_MAX, Math.round(value)))

const keysOf = (event: MouseEvent): string[] =>
  DASHBOARD_ACTIVITY_MODIFIERS.filter(
    (key) => Reflect.get(event, `${key}${ACTIVITY_KEY_SUFFIX}`) === true,
  )

const attributeOf = (element: Element, name: string, max: number): string | undefined =>
  textOf(element.getAttribute(name), max)

const targetOf = (element: Element, event: MouseEvent): DashboardActivityTargetInput => {
  const keys = keysOf(event)
  return {
    tag: element.tagName.toLowerCase().slice(0, DASHBOARD_ACTIVITY_ID_MAX),
    role: attributeOf(element, ACTIVITY_ROLE_ATTRIBUTE, DASHBOARD_ACTIVITY_ID_MAX),
    label: labelOf(element),
    href: isInPrivate(element)
      ? undefined
      : attributeOf(element, ACTIVITY_HREF_ATTRIBUTE, DASHBOARD_VISIT_SEARCH_MAX),
    name: attributeOf(element, ACTIVITY_NAME_ATTRIBUTE, DASHBOARD_ACTIVITY_ID_MAX),
    elementId: textOf(element.id, DASHBOARD_ACTIVITY_ID_MAX),
    type: attributeOf(element, ACTIVITY_TYPE_ATTRIBUTE, DASHBOARD_ACTIVITY_ID_MAX),
    x: positionOf(event.clientX),
    y: positionOf(event.clientY),
    button: event.button,
    ...(keys.length ? { keys } : {}),
  }
}

const clickHeard = (event: MouseEvent): void => {
  if (!(event instanceof MouseEvent)) return
  const element = event.target instanceof Element ? event.target.closest(ACTIVITY_CLICKABLE) : null
  if (!element || !signedIn()) return
  const at = here()
  const target = targetOf(element, event)
  window.setTimeout(() => {
    const checked = checkedOf(element)
    queued({
      ...at,
      kind: DASHBOARD_ACTIVITY_KINDS.CLICK,
      target: checked === undefined ? target : { ...target, checked },
    })
  })
}

const fieldsOf = (form: HTMLFormElement): string[] =>
  [...form.querySelectorAll(ACTIVITY_FIELDS)]
    .flatMap((field) => {
      const name =
        field.getAttribute(ACTIVITY_NAME_ATTRIBUTE) ??
        field.getAttribute(ACTIVITY_ARIA_LABEL) ??
        field.id
      return name ? [name.slice(0, DASHBOARD_ACTIVITY_ID_MAX)] : []
    })
    .slice(0, DASHBOARD_ACTIVITY_FIELDS_MAX)

const submitHeard = (event: SubmitEvent): void => {
  const form = event.target
  if (!(form instanceof HTMLFormElement) || !signedIn()) return
  const fields = fieldsOf(form)
  queued({
    ...here(),
    kind: DASHBOARD_ACTIVITY_KINDS.SUBMIT,
    target: {
      tag: form.tagName.toLowerCase(),
      label:
        attributeOf(form, ACTIVITY_ARIA_LABEL, DASHBOARD_ACTIVITY_LABEL_MAX) ??
        (event.submitter ? labelOf(event.submitter) : undefined),
      name: attributeOf(form, ACTIVITY_NAME_ATTRIBUTE, DASHBOARD_ACTIVITY_ID_MAX),
      elementId: textOf(form.id, DASHBOARD_ACTIVITY_ID_MAX),
      ...(fields.length ? { fields } : {}),
    },
  })
}

const hiddenHeard = (): void => {
  if (document.visibilityState === ACTIVITY_HIDDEN_VISIBILITY) flush()
}

export const noteQueryChange = (from: string): void => {
  if (!signedIn()) return
  queued({ ...here(), kind: DASHBOARD_ACTIVITY_KINDS.QUERY, from: from.slice(0, DASHBOARD_VISIT_SEARCH_MAX) })
}

export const installActivityTracker = (): (() => void) => {
  document.addEventListener('click', clickHeard, true)
  document.addEventListener('submit', submitHeard, true)
  document.addEventListener('visibilitychange', hiddenHeard)
  window.addEventListener('pagehide', flush)
  return () => {
    document.removeEventListener('click', clickHeard, true)
    document.removeEventListener('submit', submitHeard, true)
    document.removeEventListener('visibilitychange', hiddenHeard)
    window.removeEventListener('pagehide', flush)
    flush()
  }
}
