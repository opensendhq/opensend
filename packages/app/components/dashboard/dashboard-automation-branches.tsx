import { DashboardAutomationConditions } from '@/components/dashboard/dashboard-automation-conditions'
import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import { DASHBOARD_EDITOR_STEP_DEFAULTS } from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_BRANCH_ADD,
  DASHBOARD_EDITOR_BRANCH_CONDITIONS,
  DASHBOARD_EDITOR_BRANCH_FEW,
  DASHBOARD_EDITOR_BRANCH_FULL,
  DASHBOARD_EDITOR_BRANCH_NAME,
  DASHBOARD_EDITOR_BRANCH_REMOVE,
  editorBranchName,
} from '@/constants/dashboard-automation-editor-copy'
import type { DashboardAutomationBranchesProps } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardApiAutomationBranch } from '@/types/types/dashboard-api'
import { Plus, Trash } from '@phosphor-icons/react'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_BRANCHES_MAX,
  DASHBOARD_AUTOMATION_BRANCHES_MIN,
  DASHBOARD_AUTOMATION_STEP_KINDS,
} from '@repo/api/constants/dashboard-automations'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { Input } from '@repo/ui/components/input'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { useState } from 'react'

export function DashboardAutomationBranches({
  label,
  hint,
  branches,
  scope,
  options,
  onChange,
}: DashboardAutomationBranchesProps) {
  const [ids, setIds] = useState<number[]>(() => branches.map((_, position) => position))
  if (ids.length !== branches.length) setIds(branches.map((_, position) => position))
  const fresh = DASHBOARD_EDITOR_STEP_DEFAULTS()[DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]?.branches?.[0]
  const full = branches.length >= DASHBOARD_AUTOMATION_BRANCHES_MAX
  const few = branches.length <= DASHBOARD_AUTOMATION_BRANCHES_MIN
  const changed = (index: number, change: Partial<DashboardApiAutomationBranch>) =>
    onChange(
      branches.map((branch, position) => (position === index ? { ...branch, ...change } : branch)),
    )
  const taken = new Set(branches.map((branch) => branch.name))
  const added = () => {
    let position = branches.length + 1
    while (taken.has(editorBranchName(position))) position += 1
    setIds([...ids, Math.max(-1, ...ids) + 1])
    onChange([...branches, { ...fresh, name: editorBranchName(position) }])
  }
  const removed = (index: number) => {
    if (few) return
    setIds(ids.filter((_, position) => position !== index))
    onChange(branches.filter((_, position) => position !== index))
  }

  return (
    <DashboardAutomationFieldFrame label={label} hint={hint}>
      <div className="grid gap-3">
        {branches.map((branch, index) => (
          <div
            key={ids[index]}
            role="group"
            aria-label={branch.name || editorBranchName(index + 1)}
            className="bg-background grid gap-3 rounded-lg border p-3"
          >
            <div className="flex items-center gap-2">
              <Input
                size="sm"
                value={branch.name}
                maxLength={DASHBOARD_NAME_MAX}
                placeholder={editorBranchName(index + 1)}
                aria-label={DASHBOARD_EDITOR_BRANCH_NAME()}
                autoComplete="off"
                onChange={(event) => changed(index, { name: event.target.value })}
              />
              <Hint label={few ? DASHBOARD_EDITOR_BRANCH_FEW() : DASHBOARD_EDITOR_BRANCH_REMOVE()}>
                <Button
                  type="button"
                  variant="ghost"
                  size="iconCompact"
                  aria-label={DASHBOARD_EDITOR_BRANCH_REMOVE()}
                  aria-disabled={few || undefined}
                  className="aria-disabled:opacity-50"
                  onClick={() => removed(index)}
                >
                  <Trash />
                </Button>
              </Hint>
            </div>
            <DashboardAutomationConditions
              label={DASHBOARD_EDITOR_BRANCH_CONDITIONS()}
              conditions={branch.conditions ?? []}
              match={branch.match}
              scope={scope}
              options={options}
              onChange={(conditions, match) =>
                changed(index, { conditions, match: conditions.length > 1 ? match : undefined })
              }
            />
          </div>
        ))}
        <SubmitButton
          type="button"
          variant="outline"
          size="sm"
          className="justify-self-start"
          blockedReason={full ? DASHBOARD_EDITOR_BRANCH_FULL() : null}
          onClick={added}
        >
          <Plus />
          {DASHBOARD_EDITOR_BRANCH_ADD()}
        </SubmitButton>
      </div>
    </DashboardAutomationFieldFrame>
  )
}
