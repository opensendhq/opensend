import { DashboardWorkspacePlan } from '@/components/dashboard/dashboard-workspace-plan'
import {
  DASHBOARD_PICTURE_CHANGE,
  DASHBOARD_PICTURE_CHOOSE,
  DASHBOARD_PICTURE_LABEL,
  DASHBOARD_PICTURE_REMOVE,
  DASHBOARD_PICTURE_STEP_HINT,
  DASHBOARD_WORKSPACE_NAME_LABEL,
  DASHBOARD_WORKSPACE_NAME_PLACEHOLDER,
  DASHBOARD_WORKSPACE_STEPS,
} from '@/constants/dashboard-workspace-copy'
import type { DashboardWorkspaceStepsProps } from '@/types/interfaces/dashboard-workspace'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { IMAGE_UPLOAD_KINDS } from '@repo/api/constants/images'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { PictureField } from '@repo/ui/components/picture-field'
import { useId } from 'react'

export function DashboardWorkspaceSteps({ state, seed, autoFocus }: DashboardWorkspaceStepsProps) {
  const nameId = useId()

  if (state.step === DASHBOARD_WORKSPACE_STEPS.PLAN) {
    return (
      <DashboardWorkspacePlan
        planId={state.planId}
        interval={state.interval}
        disabled={state.busy}
        onPlan={state.setPlan}
        onInterval={state.setInterval}
      />
    )
  }

  if (state.step === DASHBOARD_WORKSPACE_STEPS.PICTURE) {
    return (
      <Field label={DASHBOARD_PICTURE_LABEL()} collapseError>
        <PictureField
          kind={IMAGE_UPLOAD_KINDS.BRAND_MARK}
          id={seed}
          name={state.name}
          src={state.picture}
          square
          disabled={state.busy}
          chooseLabel={DASHBOARD_PICTURE_CHOOSE()}
          changeLabel={DASHBOARD_PICTURE_CHANGE()}
          removeLabel={DASHBOARD_PICTURE_REMOVE()}
          onPicked={state.setPicture}
          onRemove={() => state.setPicture(null)}
        />
        <p className="text-muted-foreground mt-3 text-xs">{DASHBOARD_PICTURE_STEP_HINT()}</p>
      </Field>
    )
  }

  return (
    <Field label={DASHBOARD_WORKSPACE_NAME_LABEL()} htmlFor={nameId} collapseError>
      <Input
        id={nameId}
        name="workspace-name"
        autoComplete="organization"
        autoFocus={autoFocus}
        maxLength={DASHBOARD_NAME_MAX}
        placeholder={DASHBOARD_WORKSPACE_NAME_PLACEHOLDER()}
        data-demo="workspace-name"
        value={state.name}
        onChange={(event) => state.setName(event.target.value)}
      />
    </Field>
  )
}
