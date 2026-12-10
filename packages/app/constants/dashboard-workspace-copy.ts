import type {
  DashboardWorkspaceStepCopy,
  DashboardWorkspaceSteps,
} from '@/types/interfaces/dashboard-workspace'
import type { DashboardWorkspaceStep } from '@/types/types/dashboard-workspace'

export const DASHBOARD_WORKSPACE_STEPS: DashboardWorkspaceSteps = {
  NAME: 'name',
  PICTURE: 'picture',
  PLAN: 'plan',
}

export const DASHBOARD_WORKSPACE_STEP_ORDER: DashboardWorkspaceStep[] = [
  DASHBOARD_WORKSPACE_STEPS.NAME,
  DASHBOARD_WORKSPACE_STEPS.PICTURE,
]

export const DASHBOARD_WORKSPACE_PAID_STEPS: DashboardWorkspaceStep[] = [
  DASHBOARD_WORKSPACE_STEPS.NAME,
  DASHBOARD_WORKSPACE_STEPS.PICTURE,
  DASHBOARD_WORKSPACE_STEPS.PLAN,
]

export const DASHBOARD_WORKSPACE_STEP_COPY: Record<DashboardWorkspaceStep, DashboardWorkspaceStepCopy> =
  {
    [DASHBOARD_WORKSPACE_STEPS.NAME]: {
      title: 'Name the workspace',
      description: 'A team, a product or a client. You can change it later.',
    },
    [DASHBOARD_WORKSPACE_STEPS.PICTURE]: {
      title: 'Add a picture',
      description: 'It sits beside the name in the sidebar. You can skip it.',
    },
    [DASHBOARD_WORKSPACE_STEPS.PLAN]: {
      title: 'Choose its plan',
      description:
        'Your one free workspace is taken. Another one is paid for first, and is made as soon as the payment arrives.',
    },
  }

export const dashboardWorkspaceStepLabel = (at: number, of: number): string =>
  `Step ${at} of ${of}`

export const DASHBOARD_WORKSPACE_CREATE_ACTION: string = 'Create workspace'

export const DASHBOARD_WORKSPACE_CREATE_ACTION_ID: string = 'create-workspace'

export const DASHBOARD_WORKSPACE_CREATE_FRAME: string = 'New workspace'

export const DASHBOARD_WORKSPACE_NAME_LABEL: string = 'Workspace name'

export const DASHBOARD_WORKSPACE_NAME_PLACEHOLDER: string = 'Acme Mail'

export const DASHBOARD_WORKSPACE_CONTINUE: string = 'Continue'

export const DASHBOARD_WORKSPACE_BACK: string = 'Back'

export const DASHBOARD_WORKSPACE_CREATED_TITLE: string = 'Workspace created'

export const dashboardWorkspaceCreatedLine = (name: string): string => `You are in ${name} now.`

export const DASHBOARD_WORKSPACE_NOT_CREATED: string = 'Workspace not created'

export const DASHBOARD_WORKSPACE_WELCOME_ACTION: string = 'Open the dashboard'

export const DASHBOARD_WORKSPACE_NOT_SAVED: string = 'Workspace not saved'

export const DASHBOARD_PICTURE_LABEL: string = 'Picture'

export const DASHBOARD_PICTURE_CHOOSE: string = 'Upload a picture'

export const DASHBOARD_PICTURE_CHANGE: string = 'Change picture'

export const DASHBOARD_PICTURE_REMOVE: string = 'Remove'

export const DASHBOARD_PICTURE_STEP_HINT: string =
  'Any image up to 100 MB. You crop it, and a small copy is kept.'

export const DASHBOARD_WORKSPACE_PICTURE_HINT: string =
  'Shown in the sidebar. Any image up to 100 MB: you crop it, and a small copy is kept.'

export const DASHBOARD_PICTURE_SAVED_TITLE: string = 'Picture saved'

export const DASHBOARD_PICTURE_REMOVED_TITLE: string = 'Picture removed'

export const DASHBOARD_PICTURE_NOT_SAVED: string = 'Picture not saved'

export const DASHBOARD_WORKSPACE_PICTURE_SAVED_LINE: string =
  'The workspace shows it everywhere now.'

export const DASHBOARD_WORKSPACE_PICTURE_REMOVED_LINE: string =
  'The workspace shows its drawn picture again.'

export const DASHBOARD_WORKSPACE_ID_LABEL: string = 'Workspace ID'

export const DASHBOARD_WORKSPACE_ID_HINT: string = 'Names this workspace to the API and to support.'

export const DASHBOARD_WORKSPACE_ID_COPY: string = 'Copy the workspace ID'

export const DASHBOARD_WORKSPACE_PAY_ACTION: string = 'Continue to payment'

export const DASHBOARD_WORKSPACE_PLAN_LABEL: string = 'Plan'

export const DASHBOARD_WORKSPACE_PLAN_UNSOLD: string =
  'Paid plans are not on sale here yet, so another workspace cannot be made.'

export const DASHBOARD_WORKSPACE_PLAN_FAILED: string =
  'The plans could not be loaded. Close this and try again.'

export const DASHBOARD_WORKSPACE_UNPAID_CAPTION: string = 'Needs a plan'

export const DASHBOARD_PLAN_GATE_POLL_MS: number = 4000

export const dashboardPlanGateTitle = (name: string): string => `Choose a plan for ${name}`

export const DASHBOARD_PLAN_GATE_DESCRIPTION: string =
  'Its plan has ended, so it is locked. One workspace is free, and this one works again when a plan is paid.'

export const DASHBOARD_PLAN_GATE_WAIT: string =
  'Paid already? This page opens by itself when the payment arrives.'

export const DASHBOARD_PLAN_GATE_MEMBER: string =
  'This workspace has no plan, so it is locked. Its owner has to choose one before anyone can work in it.'

export const DASHBOARD_PLAN_GATE_CLOSE: string = 'Close this workspace'

export const DASHBOARD_PLAN_GATE_OTHERS: string = 'Or open another workspace'

export const DASHBOARD_PLAN_GATE_NOT_OPENED: string = 'Checkout not opened'

export const DASHBOARD_PLAN_GATE_NOT_CLOSED: string = 'Workspace not closed'

export const DASHBOARD_PLAN_GATE_CLOSED_TITLE: string = 'Workspace closed'

export const DASHBOARD_PLAN_GATE_CLOSED_LINE: string = 'It is gone, with everything in it.'

export const dashboardPlanGateCloseTitle = (name: string): string => `Close ${name}?`

export const DASHBOARD_PLAN_GATE_CLOSE_DESCRIPTION: string =
  'The workspace and everything in it are removed. This cannot be undone.'

export const DASHBOARD_WORKSPACE_ARRIVING_TITLE: string = 'Your new workspace is on its way'

export const DASHBOARD_WORKSPACE_ARRIVING_DESCRIPTION: string =
  'It is made the moment your payment arrives, and this page opens it by itself. That usually takes a few seconds.'

export const DASHBOARD_WORKSPACE_ARRIVING_WAIT: string = 'Waiting for the payment'

export const dashboardWorkspaceArrivingLeave = (name: string): string => `Back to ${name}`

export const DASHBOARD_WORKSPACE_ARRIVING_LATER: string =
  'If you leave this page, the workspace appears in the workspace menu when it is paid for.'

export const DASHBOARD_WORKSPACE_ARRIVING_LEFT_MS: number = 15 * 60_000

export const dashboardWorkspaceReadyLine = (name: string): string =>
  `${name} is in the workspace menu now.`
