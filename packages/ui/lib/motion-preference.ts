import { ANIMATIONS_ATTRIBUTE, ANIMATIONS_OFF } from '#ui/constants/generals'

export const prefersStillMotion = () =>
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute(ANIMATIONS_ATTRIBUTE) === ANIMATIONS_OFF
