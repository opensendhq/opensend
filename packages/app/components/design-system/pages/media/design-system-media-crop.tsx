import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemMediaPreview } from '@/components/design-system/pages/media/design-system-media-preview'
import {
  DESIGN_SYSTEM_MEDIA_PHOTO,
  DESIGN_SYSTEM_MEDIA_PHOTO_URL,
} from '@/constants/design-system-media'
import { ImageSquare, UploadSimple, User } from '@phosphor-icons/react'
import { IMAGE_UPLOAD_KINDS } from '@repo/api/constants/images'
import { useImagePick } from '@repo/client/hooks/use-image-pick'
import { Button } from '@repo/ui/components/button'
import { ImagePicker } from '@repo/ui/components/image-picker'
import { formatBytes } from '@repo/ui/lib/files'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

const samplePhoto = (): Promise<File | null> =>
  new Promise((resolve) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = DESIGN_SYSTEM_MEDIA_PHOTO.width
      canvas.height = DESIGN_SYSTEM_MEDIA_PHOTO.height
      const context = canvas.getContext('2d')
      if (!context) {
        resolve(null)
        return
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(
        (blob) =>
          resolve(
            blob ? new File([blob], DESIGN_SYSTEM_MEDIA_PHOTO.name, { type: blob.type }) : null,
          ),
        DESIGN_SYSTEM_MEDIA_PHOTO.type,
      )
    }
    image.onerror = () => resolve(null)
    image.src = DESIGN_SYSTEM_MEDIA_PHOTO_URL
  })

export function DesignSystemMediaCrop() {
  const [photo, setPhoto] = useState<File | null>(null)
  const [picture, setPicture] = useState<File | null>(null)
  const framed = useImagePick({
    kind: IMAGE_UPLOAD_KINDS.USER_AVATAR,
    upload: async (file) => setPhoto(file),
  })
  const free = useImagePick({
    kind: IMAGE_UPLOAD_KINDS.TEMPLATE_IMAGE,
    upload: async (file) => setPicture(file),
  })

  const cropSample = async (take: typeof framed.take) => {
    const file = await samplePhoto()
    if (file) {
      await take(file)
      return
    }
    toast.error('The sample image could not be drawn', {
      description: 'Choose an image from this computer instead.',
    })
  }

  return (
    <DesignSystemExample
      title="Image picker"
      uses={['image-picker']}
      note="<ImagePicker inputRef accept onFile> with useImagePick, which checks a file before it is taken"
      bodyClassName="grid items-start gap-8 md:grid-cols-2"
    >
      <div className="grid gap-3">
        <div>
          <p className="text-sm font-medium">A profile photo</p>
          <p className="text-muted-foreground mt-0.5 text-support leading-5">
            The file is checked and taken as it is. The circle is only how it is shown.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {photo ? (
            <DesignSystemMediaPreview
              file={photo}
              alt="The chosen profile photo"
              className="size-20 shrink-0 rounded-full border object-cover"
            />
          ) : (
            <span className="bg-muted text-muted-foreground flex size-20 shrink-0 items-center justify-center rounded-full border border-dashed text-xl">
              <User />
            </span>
          )}
          {photo ? (
            <div className="grid min-w-0 gap-0.5 text-support leading-5">
              <span className="truncate font-mono">{photo.name}</span>
              <span className="text-muted-foreground">
                {photo.type}, {formatBytes(photo.size)}
              </span>
            </div>
          ) : (
            <span className="text-muted-foreground text-support leading-5">No photo yet.</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={framed.choose}>
            <UploadSimple />
            Choose a photo
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-demo="crop-framed"
            onClick={() => void cropSample(framed.take)}
          >
            Use the sample image
          </Button>
        </div>
        <ImagePicker inputRef={framed.fileRef} accept={framed.accept} onFile={framed.take} />
      </div>
      <div className="grid gap-3">
        <div>
          <p className="text-sm font-medium">A template image</p>
          <p className="text-muted-foreground mt-0.5 text-support leading-5">
            It keeps its shape, and is made smaller when it is larger than an email needs.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {picture ? (
            <DesignSystemMediaPreview
              file={picture}
              alt="The chosen template image"
              className="h-20 max-w-40 shrink-0 rounded-lg border object-contain"
            />
          ) : (
            <span className="bg-muted text-muted-foreground flex h-20 w-32 shrink-0 items-center justify-center rounded-lg border border-dashed text-xl">
              <ImageSquare />
            </span>
          )}
          {picture ? (
            <div className="grid min-w-0 gap-0.5 text-support leading-5">
              <span className="truncate font-mono">{picture.name}</span>
              <span className="text-muted-foreground">
                {picture.type}, {formatBytes(picture.size)}
              </span>
            </div>
          ) : (
            <span className="text-muted-foreground text-support leading-5">No image yet.</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={free.choose}>
            <UploadSimple />
            Choose an image
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-demo="crop-free"
            onClick={() => void cropSample(free.take)}
          >
            Use the sample image
          </Button>
        </div>
        <ImagePicker inputRef={free.fileRef} accept={free.accept} onFile={free.take} />
      </div>
    </DesignSystemExample>
  )
}
