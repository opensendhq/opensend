import type { SeenWatcher } from '#ui/types/types/lib'

const observers = new Map<string, IntersectionObserver>()

const watchers = new WeakMap<Element, SeenWatcher>()

const observerFor = (margin: string, threshold: number): IntersectionObserver => {
  const key = `${margin}|${threshold}`
  const held = observers.get(key)
  if (held) return held

  const made = new IntersectionObserver(
    (entries) => {
      const screen = window.innerHeight
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        watchers.get(target)?.(isIntersecting, boundingClientRect.top >= screen)
      }
    },
    { rootMargin: margin, threshold },
  )
  observers.set(key, made)
  return made
}

export const watchSeen = (
  element: Element,
  margin: string,
  threshold: number,
  onChange: SeenWatcher,
): (() => void) => {
  const observer = observerFor(margin, threshold)
  watchers.set(element, onChange)
  observer.observe(element)

  return () => {
    observer.unobserve(element)
    watchers.delete(element)
  }
}
