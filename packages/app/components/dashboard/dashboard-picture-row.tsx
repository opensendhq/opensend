import {
  DASHBOARD_PICTURE_CHANGE,
  DASHBOARD_PICTURE_CHOOSE,
  DASHBOARD_PICTURE_REMOVE,
} from '@/constants/dashboard-workspace-copy'
import type { DashboardPictureRowProps } from '@/types/interfaces/dashboard-workspace'
import { IMAGE_UPLOAD_KINDS } from '@repo/api/constants/images'
import { PictureField } from '@repo/ui/components/picture-field'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'

export function DashboardPictureRow({
  label,
  hint,
  seed,
  name,
  src,
  square = false,
  busy,
  disabled = false,
  onPicked,
  onRemove,
}: DashboardPictureRowProps) {
  return (
    <SettingsRow label={label} hint={hint}>
      <PictureField
        kind={square ? IMAGE_UPLOAD_KINDS.BRAND_MARK : IMAGE_UPLOAD_KINDS.USER_AVATAR}
        id={seed}
        name={name}
        src={src}
        square={square}
        busy={busy}
        disabled={disabled}
        chooseLabel={DASHBOARD_PICTURE_CHOOSE()}
        changeLabel={DASHBOARD_PICTURE_CHANGE()}
        removeLabel={DASHBOARD_PICTURE_REMOVE()}
        onPicked={onPicked}
        onRemove={onRemove}
      />
    </SettingsRow>
  )
}
