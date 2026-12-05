import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { BLOG_COVER_HUB_SLOTS } from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverHub({ cover }: BlogCoverSceneProps) {
  const [centre, ...around] = cover.icons

  if (!centre) return null

  return (
    <div className="relative grid h-[436px] w-[760px] place-items-center">
      <span
        aria-hidden
        className="bg-tone-on absolute left-[60px] right-[60px] top-1/2 h-[6px] -translate-y-1/2 opacity-60"
      />
      <span
        aria-hidden
        className="bg-tone-on absolute bottom-[40px] left-1/2 top-[40px] w-[6px] -translate-x-1/2 opacity-60"
      />
      <BlogCoverPlate className="relative grid size-[184px] place-items-center">
        <BlogCoverTile icon={centre} className="size-[120px] rounded-[22px] [&_svg]:size-[64px]" />
      </BlogCoverPlate>
      {BLOG_COVER_HUB_SLOTS.map((slot, index) => {
        const Mark = around[index]

        return Mark ? (
          <BlogCoverPlate
            key={slot.id}
            className={cn(
              'absolute grid size-[112px] place-items-center [&_svg]:size-[54px]',
              slot.className,
            )}
          >
            <Mark weight="bold" />
          </BlogCoverPlate>
        ) : null
      })}
    </div>
  )
}
