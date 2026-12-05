import { MAC_USER_AGENT } from '#ui/constants/lib'

export const isMac =
  typeof window !== 'undefined' &&
  typeof navigator !== 'undefined' &&
  (MAC_USER_AGENT.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
