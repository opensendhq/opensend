import { ANIMATIONS_ATTRIBUTE } from '#ui/constants/generals'

export const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [ANIMATIONS_ATTRIBUTE],
  })
  return () => observer.disconnect()
}
