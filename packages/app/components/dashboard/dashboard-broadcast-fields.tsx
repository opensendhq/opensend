import { DashboardStudioField } from '@/components/dashboard/dashboard-studio-field'
import { DashboardStudioRow } from '@/components/dashboard/dashboard-studio-row'
import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import {
  DASHBOARD_BROADCAST_AUDIENCE_LABEL,
  DASHBOARD_BROADCAST_FROM_PLACEHOLDER,
  DASHBOARD_BROADCAST_NO_TOPIC_LABEL,
  DASHBOARD_BROADCAST_TOPIC_LABEL,
  DASHBOARD_BROADCAST_TOPICS_LIMIT,
  DASHBOARD_STUDIO_FROM_LABEL,
  DASHBOARD_STUDIO_REPLY_LABEL,
  DASHBOARD_STUDIO_SELECT_CLASS,
  studioReplyPlaceholder,
} from '@/constants/dashboard-studio'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { studioReplyInvalid } from '@/lib/dashboard-studio'
import type { DashboardBroadcastFieldsProps } from '@/types/interfaces/dashboard-studio'
import { DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { useQuery } from '@tanstack/react-query'
import { useId } from 'react'

export function DashboardBroadcastFields({
  draft,
  audiences,
  onChange,
}: DashboardBroadcastFieldsProps) {
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const audienceId = useId()
  const topicId = useId()
  const topics = useQuery(api.topics.list.queryOptions({ limit: DASHBOARD_BROADCAST_TOPICS_LIMIT }))
  const known = topics.data?.data ?? []

  return (
    <>
      <DashboardStudioRow label={DASHBOARD_BROADCAST_AUDIENCE_LABEL()} htmlFor={audienceId}>
        <Select
          value={draft.audienceId}
          onValueChange={(audience) => onChange({ audienceId: audience })}
        >
          <SelectTrigger id={audienceId} className={DASHBOARD_STUDIO_SELECT_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {audiences.map((option) => (
              <SelectItem key={option.value} value={option.value} description={option.description}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </DashboardStudioRow>
      {known.length > 0 ? (
        <DashboardStudioRow label={DASHBOARD_BROADCAST_TOPIC_LABEL()} htmlFor={topicId}>
          <Select
            value={draft.topicId || DASHBOARD_FIELD_NONE}
            onValueChange={(topic) =>
              onChange({ topicId: topic === DASHBOARD_FIELD_NONE ? '' : topic })
            }
          >
            <SelectTrigger id={topicId} className={DASHBOARD_STUDIO_SELECT_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DASHBOARD_FIELD_NONE}>
                {DASHBOARD_BROADCAST_NO_TOPIC_LABEL()}
              </SelectItem>
              {known.map((topic) => (
                <SelectItem key={topic.id} value={topic.id} description={topic.description}>
                  {topic.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DashboardStudioRow>
      ) : null}
      <DashboardStudioField
        label={DASHBOARD_STUDIO_FROM_LABEL()}
        value={draft.from}
        placeholder={DASHBOARD_BROADCAST_FROM_PLACEHOLDER()}
        maxLength={DASHBOARD_TEXT_MAX}
        onValueChange={(from) => onChange({ from })}
      />
      <DashboardStudioField
        label={DASHBOARD_STUDIO_REPLY_LABEL()}
        value={draft.replyTo}
        placeholder={studioReplyPlaceholder(workspace.data?.replyTo)}
        maxLength={DASHBOARD_TEXT_MAX}
        invalid={studioReplyInvalid(draft.replyTo)}
        onValueChange={(replyTo) => onChange({ replyTo })}
      />
    </>
  )
}
