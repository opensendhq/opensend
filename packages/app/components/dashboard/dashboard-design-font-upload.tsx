import {
  DASHBOARD_DESIGN_FONT_ACCEPT,
  DASHBOARD_DESIGN_FONT_UPLOAD,
  DASHBOARD_DESIGN_FONT_UPLOAD_INPUT,
} from '@/constants/dashboard-design'
import { useDashboardFontUpload } from '@/hooks/use-dashboard-font-upload'
import type { DashboardDesignFontUploadProps } from '@/types/interfaces/dashboard-design'
import { UploadSimple } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { ImagePicker } from '@repo/ui/components/image-picker'

export function DashboardDesignFontUpload({ onUploaded }: DashboardDesignFontUploadProps) {
  const upload = useDashboardFontUpload(onUploaded)

  return (
    <>
      <Button
        type="button"
        size="tiny"
        variant="outline"
        isLoading={upload.busy}
        onClick={upload.choose}
        className="self-start"
      >
        <UploadSimple />
        {DASHBOARD_DESIGN_FONT_UPLOAD()}
      </Button>
      <ImagePicker
        inputRef={upload.fileRef}
        accept={DASHBOARD_DESIGN_FONT_ACCEPT}
        onFile={upload.take}
        label={DASHBOARD_DESIGN_FONT_UPLOAD_INPUT()}
      />
    </>
  )
}
