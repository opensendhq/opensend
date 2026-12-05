import type { Origin } from '#ui/types/types/hooks'
import type { ViewTransitionSupport } from '#ui/types/interfaces/hooks'
import { THEME_WIPE_ATTRIBUTE } from '#ui/constants/focus'
import { prefersStillMotion } from '#ui/lib/motion-preference'

export function wipe(apply: () => void, origin?: Origin) {
  const doc = document as Document & ViewTransitionSupport

  if (!doc.startViewTransition || prefersStillMotion()) {
    apply()
    return
  }

  const x = origin?.clientX ?? window.innerWidth / 2
  const y = origin?.clientY ?? window.innerHeight / 2
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

  const root = document.documentElement
  root.setAttribute(THEME_WIPE_ATTRIBUTE, '')
  const transition = doc.startViewTransition(apply)
  const settle = () => root.removeAttribute(THEME_WIPE_ATTRIBUTE)
  transition.finished.then(settle, settle)

  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      {
        duration: 520,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: '::view-transition-new(root)',
      },
    )
  })
}
