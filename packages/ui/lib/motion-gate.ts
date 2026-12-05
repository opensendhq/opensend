import { ANIMATIONS_ATTRIBUTE, ANIMATIONS_KEY, ANIMATIONS_OFF } from '#ui/constants/generals'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { preferenceOff, storePreference } from '#ui/lib/stored-preference'
import { REDUCED_MOTION_QUERY } from '#ui/constants/ui'
import { MotionGlobalConfig } from 'motion/react'

export const reducedMotionQuery = () => window.matchMedia(REDUCED_MOTION_QUERY)

export const storedAnimationsOff = () => preferenceOff(ANIMATIONS_KEY, ANIMATIONS_OFF)

export const storeAnimations = (on: boolean) =>
  storePreference(ANIMATIONS_KEY, ANIMATIONS_OFF, on)

export const syncMotionLibrary = () => {
  MotionGlobalConfig.skipAnimations = prefersStillMotion()
}

export const applyStillMotion = (still: boolean) => {
  const root = document.documentElement
  if (still) root.setAttribute(ANIMATIONS_ATTRIBUTE, ANIMATIONS_OFF)
  else root.removeAttribute(ANIMATIONS_ATTRIBUTE)
  syncMotionLibrary()
}
