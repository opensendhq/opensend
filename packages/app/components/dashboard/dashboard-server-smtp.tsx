import {
  DASHBOARD_SERVER_SMTP_BODY_CLASS,
  DASHBOARD_SERVER_SMTP_COLUMNS,
  DASHBOARD_SERVER_SMTP_DESCRIPTION,
  DASHBOARD_SERVER_SMTP_HOST,
  DASHBOARD_SERVER_SMTP_NOTE,
  DASHBOARD_SERVER_SMTP_OFF,
  DASHBOARD_SERVER_SMTP_PASSWORD,
  DASHBOARD_SERVER_SMTP_PASSWORD_VALUE,
  DASHBOARD_SERVER_SMTP_PLAIN,
  DASHBOARD_SERVER_SMTP_PORT,
  DASHBOARD_SERVER_SMTP_TITLE,
  DASHBOARD_SERVER_SMTP_USER,
  dashboardServerSmtpAddress,
} from '@/constants/dashboard-server'
import type { DashboardServerSmtpProps } from '@/types/interfaces/dashboard-server'
import { Info } from '@phosphor-icons/react'
import { DASHBOARD_SMTP_USER } from '@repo/api/constants/dashboard-smtp'
import { Notice } from '@repo/ui/components/notice'
import { PropertyList } from '@repo/ui/components/property-list'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export function DashboardServerSmtp({ smtp }: DashboardServerSmtpProps) {
  const plain =
    smtp?.plainHost && smtp.plainPort !== null
      ? dashboardServerSmtpAddress(smtp.plainHost, smtp.plainPort)
      : null
  const items: PropertyListItem[] = smtp
    ? [
        { id: 'host', label: DASHBOARD_SERVER_SMTP_HOST(), value: smtp.host, copy: smtp.host, field: true },
        ...(smtp.port === null
          ? []
          : [
              {
                id: 'port',
                label: DASHBOARD_SERVER_SMTP_PORT(),
                value: String(smtp.port),
                copy: String(smtp.port),
                field: true,
              },
            ]),
        ...(plain ? [{ id: 'plain', label: DASHBOARD_SERVER_SMTP_PLAIN(), value: plain, copy: plain, field: true }] : []),
        {
          id: 'user',
          label: DASHBOARD_SERVER_SMTP_USER(),
          value: DASHBOARD_SMTP_USER,
          copy: DASHBOARD_SMTP_USER,
          field: true,
        },
        { id: 'password', label: DASHBOARD_SERVER_SMTP_PASSWORD(), value: DASHBOARD_SERVER_SMTP_PASSWORD_VALUE() },
      ]
    : []

  return (
    <SettingsSection title={DASHBOARD_SERVER_SMTP_TITLE()} description={DASHBOARD_SERVER_SMTP_DESCRIPTION()}>
      <div className={DASHBOARD_SERVER_SMTP_BODY_CLASS}>
        {smtp ? (
          <>
            <PropertyList items={items} columns={DASHBOARD_SERVER_SMTP_COLUMNS} />
            <Notice icon={Info}>{DASHBOARD_SERVER_SMTP_NOTE()}</Notice>
          </>
        ) : (
          <Notice icon={Info}>{DASHBOARD_SERVER_SMTP_OFF()}</Notice>
        )}
      </div>
    </SettingsSection>
  )
}
