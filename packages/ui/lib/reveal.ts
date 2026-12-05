const observers = new Map<string, IntersectionObserver>()

const watchers = new WeakMap<Element, (seen: boolean) => void>()

const observerFor = (margin: string, threshold: number): IntersectionObserver => {
  const key = `${margin}|${threshold}`
  const held = observers.get(key)
  if (held) return held

  const made = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) watchers.get(entry.target)?.(entry.isIntersecting)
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
  onChange: (seen: boolean) => void,
): (() => void) => {
  const observer = observerFor(margin, threshold)
  watchers.set(element, onChange)
  observer.observe(element)

  return () => {
    observer.unobserve(element)
    watchers.delete(element)
  }
}

export const isBelowScreen = (element: Element): boolean =>
  element.getBoundingClientRect().top >= window.innerHeight
