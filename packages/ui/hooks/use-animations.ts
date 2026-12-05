import { useStillMotion } from '#ui/hooks/use-still-motion'
import { useUiSettings } from '#ui/hooks/use-ui-settings'

export function useAnimations() {
  const settings = useUiSettings()
  const still = useStillMotion()

  return (settings?.animations ?? true) && !still
}
