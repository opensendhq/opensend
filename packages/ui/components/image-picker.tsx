import type { ImagePickerProps } from '#ui/types/interfaces/image-crop'

export function ImagePicker({ inputRef, accept, onFile, label }: ImagePickerProps) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      aria-label={label}
      className="hidden"
      tabIndex={-1}
      onChange={(event) => {
        const file = event.target.files?.[0]
        event.target.value = ''
        void onFile(file)
      }}
    />
  )
}
