import { DashboardBroadcastFields } from '@/components/dashboard/dashboard-broadcast-fields'
import { DashboardBroadcastPreview } from '@/components/dashboard/dashboard-broadcast-preview'
import { DashboardDesignEditor } from '@/components/dashboard/dashboard-design-editor'
import { DASHBOARD_BROADCAST_VARIABLES_HEADING } from '@/constants/dashboard-design-panels-inspector'
import {
  DASHBOARD_BROADCAST_DESIGN_TAB_ITEMS,
  DASHBOARD_BROADCAST_DESIGN_TABS_LABEL,
} from '@/constants/dashboard-design-studio'
import { DASHBOARD_BROADCAST_SUBJECT_PLACEHOLDER } from '@/constants/dashboard-studio'
import { broadcastVariables } from '@/lib/dashboard-studio'
import type { DashboardBroadcastDesignProps } from '@/types/interfaces/dashboard-design'
import { DASHBOARD_PROPERTIES_MAX } from '@repo/api/constants/dashboard-people'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function DashboardBroadcastDesign({
  broadcast,
  draft,
  design,
  editor,
  audiences,
  recipients,
  onChange,
  onSubmit,
}: DashboardBroadcastDesignProps) {
  const broadcastDesignTabItems = useMemo(() => DASHBOARD_BROADCAST_DESIGN_TAB_ITEMS(), [])
  const api = useDashboard()
  const properties = useQuery(
    api.contactProperties.list.queryOptions({ limit: DASHBOARD_PROPERTIES_MAX }),
  )
  const keys = useMemo(
    () => (properties.data?.data ?? []).map((property) => property.key),
    [properties.data],
  )

  return (
    <DashboardDesignEditor
      tabs={broadcastDesignTabItems}
      tabsLabel={DASHBOARD_BROADCAST_DESIGN_TABS_LABEL()}
      design={design}
      editor={editor}
      subject={draft.subject}
      subjectPlaceholder={DASHBOARD_BROADCAST_SUBJECT_PLACEHOLDER()}
      onSubject={(subject) => onChange({ subject })}
      variables={broadcastVariables(draft, keys)}
      variablesHeading={DASHBOARD_BROADCAST_VARIABLES_HEADING()}
      onSubmit={onSubmit}
      preview={
        <DashboardBroadcastPreview
          subject={draft.subject}
          from={draft.from}
          html={broadcast.html ?? ''}
          text={broadcast.text ?? ''}
          recipients={recipients}
        />
      }
      settings={
        <DashboardBroadcastFields draft={draft} audiences={audiences} onChange={onChange} />
      }
    />
  )
}
