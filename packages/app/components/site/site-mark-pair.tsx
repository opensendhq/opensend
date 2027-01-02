import { SITE_MARK_TILE_CLASS } from '@/constants/site'
import type { SiteMarkPairProps } from '@/types/interfaces/site'
import { IconTile } from '@repo/ui/components/icon-tile'
import { ProductMark } from '@repo/ui/components/product-mark'
import { ICON_TILE_SIZES } from '@repo/ui/constants/shell'

export function SiteMarkPair({ icon, brand }: SiteMarkPairProps) {
  return (
    <span aria-hidden className="flex shrink-0 items-center">
      {icon || brand ? (
        <>
          <IconTile
            icon={icon}
            brand={brand}
            size={ICON_TILE_SIZES.LG}
            className={SITE_MARK_TILE_CLASS}
          />
          <span className="bg-tone-edge h-0.5 w-4" />
        </>
      ) : null}
      <IconTile icon={ProductMark} size={ICON_TILE_SIZES.LG} className={SITE_MARK_TILE_CLASS} />
    </span>
  )
}
