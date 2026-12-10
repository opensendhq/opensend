import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { IMAGE_UPLOAD_KINDS } from '@repo/api/constants/images'
import { ImageCropDialog } from '@repo/ui/components/image-crop-dialog'
import { Label } from '@repo/ui/components/label'
import { PictureField } from '@repo/ui/components/picture-field'
import { useObjectUrl } from '@repo/ui/hooks/use-object-url'
import { useState } from 'react'

export function DesignSystemMediaPictures() {
  const [person, setPerson] = useState<File | null>(null)
  const [workspace, setWorkspace] = useState<File | null>(null)
  const personUrl = useObjectUrl(person)
  const workspaceUrl = useObjectUrl(workspace)

  return (
    <DesignSystemExample
      title="Picture"
      uses={[
        'picture-field',
        'image-crop-dialog',
        'image-crop-dialog/image-crop-body',
        'image-crop-dialog/frame-cropper',
        'image-crop-dialog/crop-preview',
        'image-crop-dialog/crop-zoom',
        'image-crop-dialog/image-crop-actions',
        'image-crop-dialog/image-crop-failure',
        'image-picker',
      ]}
      note="<PictureField kind src onPicked onRemove> · <ImageCropDialog /> once per app"
      bodyClassName="grid items-start gap-6 md:grid-cols-2"
    >
      <div className="grid gap-2">
        <Label>A person</Label>
        <PictureField
          kind={IMAGE_UPLOAD_KINDS.USER_AVATAR}
          id="ada@example.com"
          name="Ada Lovelace"
          src={personUrl}
          chooseLabel="Upload a picture"
          changeLabel="Change picture"
          removeLabel="Remove"
          onPicked={setPerson}
          onRemove={() => setPerson(null)}
        />
      </div>
      <div className="grid gap-2">
        <Label>A workspace</Label>
        <PictureField
          kind={IMAGE_UPLOAD_KINDS.BRAND_MARK}
          id="ws_7fa0613c28231f46"
          name="Acme Mail"
          src={workspaceUrl}
          square
          chooseLabel="Upload a picture"
          changeLabel="Change picture"
          removeLabel="Remove"
          onPicked={setWorkspace}
          onRemove={() => setWorkspace(null)}
        />
      </div>
      <p className="text-muted-foreground text-support leading-5 md:col-span-2">
        Any image up to 100 MB goes in. The dialog crops it to a square, and what comes out is a
        small WebP file, whatever went in.
      </p>
      <ImageCropDialog />
    </DesignSystemExample>
  )
}
