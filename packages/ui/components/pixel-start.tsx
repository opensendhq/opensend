import { PIXEL_START } from '#ui/constants/pixel-start'
import { useHydrated } from '#ui/hooks/use-hydrated'

export function PixelStart() {
  const hydrated = useHydrated()
  if (hydrated) return null
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: import.meta.env.SSR ? PIXEL_START : '' }}
    />
  )
}
