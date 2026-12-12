import {
  DASHBOARD_ALL_DOMAINS,
  DASHBOARD_ALL_DOMAINS_VALUE,
  DASHBOARD_PERMISSIONS,
} from '@/constants/dashboard'
import {
  DASHBOARD_API_KEY_ALL_DOMAINS_HINT,
  DASHBOARD_API_KEY_DOMAIN_LABEL,
  DASHBOARD_API_KEY_NAME_LABEL,
  DASHBOARD_API_KEY_NAME_PLACEHOLDER,
  DASHBOARD_API_KEYS_PERMISSION_LABEL,
} from '@/constants/dashboard-api-key-copy'
import type { DashboardApiKeyFieldsProps } from '@/types/interfaces/dashboard'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { useId } from 'react'

export function DashboardApiKeyFields({
  name,
  onName,
  permission,
  onPermission,
  domain,
  onDomain,
  domains,
}: DashboardApiKeyFieldsProps) {
  const nameId = useId()

  return (
    <div className="grid gap-4" data-demo="create-key-fields">
      <div className="grid gap-2">
        <Label htmlFor={nameId}>{DASHBOARD_API_KEY_NAME_LABEL()}</Label>
        <Input
          id={nameId}
          value={name}
          onChange={(event) => onName(event.target.value)}
          placeholder={DASHBOARD_API_KEY_NAME_PLACEHOLDER()}
          aria-required
          autoComplete="off"
        />
      </div>
      <div className="grid gap-2">
        <Label>{DASHBOARD_API_KEYS_PERMISSION_LABEL()}</Label>
        <Select value={permission} onValueChange={onPermission}>
          <SelectTrigger aria-label={DASHBOARD_API_KEYS_PERMISSION_LABEL()}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DASHBOARD_PERMISSIONS().map((entry) => (
              <SelectItem key={entry.value} value={entry.value} description={entry.description}>
                {entry.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {permission === DASHBOARD_KEY_ACCESS.SENDING ? (
        <div className="grid gap-2">
          <Label>{DASHBOARD_API_KEY_DOMAIN_LABEL()}</Label>
          <Select value={domain} onValueChange={onDomain}>
            <SelectTrigger aria-label={DASHBOARD_API_KEY_DOMAIN_LABEL()}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value={DASHBOARD_ALL_DOMAINS_VALUE}
                description={DASHBOARD_API_KEY_ALL_DOMAINS_HINT()}
              >
                {DASHBOARD_ALL_DOMAINS()}
              </SelectItem>
              {domains.map((entry) => (
                <SelectItem key={entry.value} value={entry.value} description={entry.description}>
                  {entry.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </div>
  )
}
