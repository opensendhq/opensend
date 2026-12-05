import { REDUCED_MOTION_QUERY } from '#ui/constants/ui'

export const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(REDUCED_MOTION_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export const getSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches
