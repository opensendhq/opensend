import { DASHBOARD_EDITOR_CONDITION_NONE_HINT } from '@/constants/dashboard-automation-editor'
import { Funnel } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { DashboardAutomationConditionRow } from '@/components/dashboard/dashboard-automation-condition-row'
import { DashboardAutomationOptionSelect } from '@/components/dashboard/dashboard-automation-option-select'
import {
  DASHBOARD_EDITOR_CONDITION_ADD,
  DASHBOARD_EDITOR_CONDITION_MATCH_LABEL,
  DASHBOARD_EDITOR_CONDITION_NONE,
  DASHBOARD_EDITOR_MATCH_OPTIONS,
} from '@/constants/dashboard-automation-editor'
import { DASHBOARD_EDITOR_CONDITION_ADD_GROUP } from '@/constants/dashboard-automation-editor-copy'
import { editorConditionOf, editorPatched } from '@/lib/dashboard-automation-editor'
import { editorMatchOf } from '@/lib/dashboard-automation-editor-values'
import type { DashboardAutomationConditionListProps } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardApiCondition } from '@/types/types/dashboard-api'
import { Plus } from '@phosphor-icons/react'
import {
  DASHBOARD_AUTOMATION_CONDITIONS_MAX,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_MATCHES,
} from '@repo/api/constants/dashboard-automations'
import type { DashboardConditionKind } from '@repo/api/types/types/dashboard-automations'
import { Button } from '@repo/ui/components/button'
import { useMemo, useState } from 'react'

export function DashboardAutomationConditionList({
  conditions,
  match,
  scope,
  options,
  nested = false,
  onChange,
}: DashboardAutomationConditionListProps) {
  const editorMatchOptions = useMemo(() => DASHBOARD_EDITOR_MATCH_OPTIONS(), [])
  const [ids, setIds] = useState<number[]>(() => conditions.map((_, position) => position))
  if (ids.length !== conditions.length) setIds(conditions.map((_, position) => position))
  const leaves = scope.filter((kind) => kind !== DASHBOARD_CONDITION_KINDS.GROUP)
  const [first] = leaves
  const grouped = !nested && scope.includes(DASHBOARD_CONDITION_KINDS.GROUP)
  const full = conditions.length >= DASHBOARD_AUTOMATION_CONDITIONS_MAX

  const add = (kind: DashboardConditionKind) => {
    setIds([...ids, Math.max(-1, ...ids) + 1])
    onChange([...conditions, editorConditionOf(kind)], match)
  }

  const replace = (position: number, next: DashboardApiCondition) =>
    onChange(
      conditions.map((each, at) => (at === position ? next : each)),
      match,
    )

  return (
    <>
      {conditions.length > 1 ? (
        <DashboardAutomationOptionSelect
          label={DASHBOARD_EDITOR_CONDITION_MATCH_LABEL()}
          value={match ?? DASHBOARD_CONDITION_MATCHES.ALL}
          options={editorMatchOptions}
          onChange={(next) => onChange(conditions, editorMatchOf(next))}
        />
      ) : null}
      {conditions.length === 0 ? (
        <EmptySlot
          framed
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={Funnel}
          title={DASHBOARD_EDITOR_CONDITION_NONE()}
          description={DASHBOARD_EDITOR_CONDITION_NONE_HINT()}
        />
      ) : null}
      {conditions.map((condition, position) => (
        <DashboardAutomationConditionRow
          key={ids[position]}
          condition={condition}
          scope={nested ? leaves : scope}
          options={options}
          onChange={(next) => replace(position, next)}
          onRemove={() => {
            setIds(ids.filter((_, at) => at !== position))
            onChange(
              conditions.filter((_, at) => at !== position),
              match,
            )
          }}
        >
          {!nested && condition.kind === DASHBOARD_CONDITION_KINDS.GROUP ? (
            <DashboardAutomationConditionList
              nested
              conditions={condition.conditions ?? []}
              match={condition.match}
              scope={leaves}
              options={options}
              onChange={(inner, innerMatch) =>
                replace(
                  position,
                  editorPatched(condition, {
                    conditions: inner,
                    match: inner.length > 1 ? innerMatch : undefined,
                  }),
                )
              }
            />
          ) : null}
        </DashboardAutomationConditionRow>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={full || !first}
          onClick={() => {
            if (first) add(first)
          }}
        >
          <Plus />
          {DASHBOARD_EDITOR_CONDITION_ADD()}
        </Button>
        {grouped ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={full}
            onClick={() => add(DASHBOARD_CONDITION_KINDS.GROUP)}
          >
            <Plus />
            {DASHBOARD_EDITOR_CONDITION_ADD_GROUP()}
          </Button>
        ) : null}
      </div>
    </>
  )
}
