import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#ui/components/dialog'
import { ImageCropActions } from '#ui/components/image-crop-dialog/image-crop-actions'
import { ImageCropBody } from '#ui/components/image-crop-dialog/image-crop-body'
import { ImagePicker } from '#ui/components/image-picker'
import { IMAGE_CROP_DIALOG_CLASS } from '#ui/constants/image-crop'
import { useImageCropDialog } from '#ui/hooks/use-image-crop-dialog'
import { m } from '@repo/messages/paraglide/messages'

export function ImageCropDialog() {
  const dialog = useImageCropDialog()
  const { mounted, open, spec, aspect, shape, source, failure, saving, ready } = dialog

  if (!mounted) return null

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) dialog.cancel()
      }}
    >
      <DialogContent
        depth={4}
        className={IMAGE_CROP_DIALOG_CLASS}
        frameTitle={m['app.imageCrop.frameTitle']()}
        onFormSubmit={() => void dialog.save()}
        onCloseAutoFocus={dialog.restoreFocus}
        frameActions={<ImageCropActions saving={saving} ready={ready} onCancel={dialog.cancel} />}
      >
        <DialogHeader>
          <DialogTitle>{spec ? spec.title() : null}</DialogTitle>
          <DialogDescription>{m['app.imageCrop.frameDescription']()}</DialogDescription>
        </DialogHeader>
        {aspect && shape ? (
          <ImageCropBody
            source={source}
            aspect={aspect}
            shape={shape}
            problem={failure}
            onCrop={dialog.setCrop}
            onChooseAnother={dialog.chooseAnother}
          />
        ) : null}
        <ImagePicker
          inputRef={dialog.chooserRef}
          accept={dialog.accept}
          onFile={dialog.takeAnother}
        />
      </DialogContent>
    </Dialog>
  )
}
