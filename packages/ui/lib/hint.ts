import { HINT_INERT_SELECTOR, HINT_OWN_ACTION_SELECTOR } from '#ui/constants/ui'

export const runsOwnAction = (target: Element) =>
  target.matches(HINT_OWN_ACTION_SELECTOR) && !target.matches(HINT_INERT_SELECTOR)
