import { SITE_PROGRESS_CLASS } from '@/constants/site'
import type { SiteProgressProps } from '@/types/interfaces/site'
import { PixelProgress } from '@repo/ui/components/pixel-progress'
import { useReadShare } from '@repo/ui/hooks/use-read-share'

export function SiteProgress({ target }: SiteProgressProps) {
  const share = useReadShare(target)

  return (
    <div className={SITE_PROGRESS_CLASS}>
      <PixelProgress share={share} />
    </div>
  )
}
