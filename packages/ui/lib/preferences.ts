import { applyKeyHints, keyHintsStoredOff } from '#ui/lib/key-hints'
import { applyStillMotion, reducedMotionQuery, storedAnimationsOff } from '#ui/lib/motion-gate'
import { subscribePreferences } from '#ui/lib/stored-preference'

export const installPreferences = () => {
  const media = reducedMotionQuery()
  const apply = () => {
    applyStillMotion(storedAnimationsOff() || media.matches)
    applyKeyHints(!keyHintsStoredOff())
  }
  apply()
  media.addEventListener('change', apply)
  const stop = subscribePreferences(apply)
  return () => {
    media.removeEventListener('change', apply)
    stop()
  }
}
