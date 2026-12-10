import { Button } from '#ui/components/button'
import { Slider } from '#ui/components/slider'
import {
  IMAGE_CROP_SLIDER_STEP,
  IMAGE_CROP_ZOOM_ROW_CLASS,
  IMAGE_CROP_ZOOM_STEP,
} from '#ui/constants/image-crop'
import type { CropZoomProps } from '#ui/types/interfaces/image-crop'
import { MagnifyingGlassMinus, MagnifyingGlassPlus } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function CropZoom({ zoom, max, onZoom }: CropZoomProps) {
  return (
    <div className={IMAGE_CROP_ZOOM_ROW_CLASS}>
      <Button
        type="button"
        variant="quiet"
        size="iconCompact"
        aria-label={m['app.imageCrop.zoomOut']()}
        disabled={zoom <= 1}
        onClick={() => onZoom(zoom - IMAGE_CROP_ZOOM_STEP)}
      >
        <MagnifyingGlassMinus />
      </Button>
      <Slider
        min={1}
        max={max}
        step={IMAGE_CROP_SLIDER_STEP}
        value={[zoom]}
        disabled={max <= 1}
        thumbLabel={m['app.imageCrop.zoom']()}
        thumbValueText={m['app.imageCrop.zoomValue']({ percent: Math.round(zoom * 100) })}
        onValueChange={([next]) => {
          if (next !== undefined) onZoom(next)
        }}
      />
      <Button
        type="button"
        variant="quiet"
        size="iconCompact"
        aria-label={m['app.imageCrop.zoomIn']()}
        disabled={zoom >= max}
        onClick={() => onZoom(zoom + IMAGE_CROP_ZOOM_STEP)}
      >
        <MagnifyingGlassPlus />
      </Button>
    </div>
  )
}
