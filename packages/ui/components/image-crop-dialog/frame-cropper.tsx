import { CropPreview } from '#ui/components/image-crop-dialog/crop-preview'
import { CropZoom } from '#ui/components/image-crop-dialog/crop-zoom'
import {
  IMAGE_CROP_AREA_CLASS,
  IMAGE_CROP_CHECKER_CLASS,
  IMAGE_CROP_MASK_CLASS,
  IMAGE_CROP_SHAPE_CLASSES,
} from '#ui/constants/image-crop'
import { useFrameCrop } from '#ui/hooks/use-frame-crop'
import { cn } from '#ui/lib/utils'
import type { FrameCropperProps } from '#ui/types/interfaces/image-crop'
import { m } from '@repo/messages/paraglide/messages'

export function FrameCropper({ source, aspect, shape, onCrop }: FrameCropperProps) {
  const crop = useFrameCrop({ source, aspect, onCrop })
  const { areaRef, hintId, handlers, onKeyDown, zoom, maxZoom, measured, setZoom } = crop

  return (
    <div>
      <div
        ref={areaRef}
        role="group"
        tabIndex={0}
        aria-label={m['app.imageCrop.area']()}
        aria-describedby={hintId}
        data-crop-area=""
        className={cn(IMAGE_CROP_AREA_CLASS, IMAGE_CROP_CHECKER_CLASS)}
        onKeyDown={onKeyDown}
        {...handlers}
      >
        {measured ? (
          <>
            <CropPreview bitmap={source.preview} style={crop.imageStyle} />
            <span
              className={cn(IMAGE_CROP_MASK_CLASS, IMAGE_CROP_SHAPE_CLASSES[shape])}
              style={crop.maskStyle}
            />
          </>
        ) : null}
      </div>
      <p id={hintId} className="sr-only">
        {m['app.imageCrop.frameHint']()}
      </p>
      <CropZoom zoom={zoom} max={maxZoom} onZoom={setZoom} />
    </div>
  )
}
