import { DASHBOARD_ACCESS_KEY_ID_PLACEHOLDER } from '@/constants/dashboard-placeholders'
import {
  DASHBOARD_SERVER_SENDING_ACCESS_KEY_ID_LABEL,
  DASHBOARD_SERVER_SENDING_REGION_LABEL,
  DASHBOARD_SERVER_SENDING_REGION_PLACEHOLDER,
  DASHBOARD_SERVER_SENDING_REGIONS,
} from '@/constants/dashboard-server'
import type { DashboardServerSendingAccessProps } from '@/types/interfaces/dashboard-server'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { SearchSelect } from '@repo/ui/components/search-select'
import { useId } from 'react'

export function DashboardServerSendingAccess({
  typed,
  disabled,
  invalid,
  onType,
}: DashboardServerSendingAccessProps) {
  const regionId = useId()
  const accessKeyId = useId()

  return (
    <>
      <Field label={DASHBOARD_SERVER_SENDING_REGION_LABEL()} htmlFor={regionId} collapseError>
        <SearchSelect
          id={regionId}
          ariaLabel={DASHBOARD_SERVER_SENDING_REGION_LABEL()}
          placeholder={DASHBOARD_SERVER_SENDING_REGION_PLACEHOLDER()}
          options={DASHBOARD_SERVER_SENDING_REGIONS()}
          value={typed.region}
          disabled={disabled}
          invalid={invalid && !typed.region}
          className="w-full"
          onChange={(region) => onType({ region })}
        />
      </Field>
      <Field
        label={DASHBOARD_SERVER_SENDING_ACCESS_KEY_ID_LABEL()}
        htmlFor={accessKeyId}
        collapseError
      >
        <Input
          id={accessKeyId}
          name="access-key-id"
          autoComplete="off"
          spellCheck={false}
          placeholder={DASHBOARD_ACCESS_KEY_ID_PLACEHOLDER()}
          disabled={disabled}
          value={typed.accessKeyId}
          aria-invalid={invalid && !typed.accessKeyId ? true : undefined}
          onChange={(event) => onType({ accessKeyId: event.target.value })}
        />
      </Field>
    </>
  )
}
