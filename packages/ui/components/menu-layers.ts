import { NESTED_LAYER_SELECTOR } from '#ui/constants/ui'

export const startedInsideNestedLayer = (event: Event | undefined): boolean => {
  const target = event?.target
  if (!(target instanceof Element)) return false
  return Boolean(target.closest(NESTED_LAYER_SELECTOR))
}
