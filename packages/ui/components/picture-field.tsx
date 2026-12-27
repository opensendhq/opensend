import { Button } from '#ui/components/button'
import { EntityAvatar } from '#ui/components/entity-avatar'
import { ImagePicker } from '#ui/components/image-picker'
import { IMAGE_UNREADABLE_COPY } from '#ui/constants/image-crop'
import { ENTITY_KINDS } from '#ui/constants/ui'
import { requestImageCrop } from '#ui/lib/image-crop-bridge'
import { preloadImageCropDialog } from '#ui/lib/image-crop-late'
import { cropAcceptAttribute, preflightImageFile } from '#ui/lib/image-preflight'
import { toast } from '#ui/lib/toast'
import { cn } from '#ui/lib/utils'
import type { PictureFieldProps } from '#ui/types/interfaces/image-crop'
import { cva } from 'class-variance-authority'
import { useEffect, useRef } from 'react'

const pictureVariants = cva('size-14', {
  variants: {
    square: {
      true: 'rounded-lg',
      false: 'rounded-full',
    },
  },
  defaultVariants: { square: false },
})

export function PictureField({
  kind,
  id,
  name,
  src,
  square = false,
  busy = false,
  disabled = false,
  chooseLabel,
  changeLabel,
  removeLabel,
  onPicked,
  onRemove,
  className,
}: PictureFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const idle = !disabled && !busy

  useEffect(preloadImageCropDialog, [])

  const take = async (file: File | undefined) => {
    if (!file || !idle) return
    const checked = await preflightImageFile(file, kind)
    if (!checked.ok) {
      toast.error(checked.message, { description: checked.description })
      return
    }
    if (checked.vector) {
      const { message, description } = IMAGE_UNREADABLE_COPY()
      toast.error(message, { description })
      return
    }
    const cropped = await requestImageCrop({ file: checked.file, header: checked.header }, kind)
    if (cropped) onPicked(cropped)
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <EntityAvatar
        id={id}
        src={src}
        name={name}
        kind={square ? ENTITY_KINDS.ORG : ENTITY_KINDS.PERSON}
        square={square}
        className={pictureVariants({ square })}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-picture-choose=""
          disabled={!idle}
          isLoading={busy}
          onClick={() => inputRef.current?.click()}
        >
          {src ? changeLabel : chooseLabel}
        </Button>
        {src && onRemove ? (
          <Button type="button" variant="ghost" size="sm" disabled={!idle} onClick={onRemove}>
            {removeLabel}
          </Button>
        ) : null}
      </div>
      <ImagePicker
        inputRef={inputRef}
        accept={cropAcceptAttribute(kind)}
        onFile={take}
        label={chooseLabel}
      />
    </div>
  )
}
