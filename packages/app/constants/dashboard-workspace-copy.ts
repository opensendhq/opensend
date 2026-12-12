import type {
  DashboardWorkspaceStepCopy,
  DashboardWorkspaceSteps,
} from '@/types/interfaces/dashboard-workspace'
import type { DashboardWorkspaceStep } from '@/types/types/dashboard-workspace'
import { m } from '@repo/messages/paraglide/messages'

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
      title: () => m['dashboard.workspaceCopy.workspaceStepCopy.name.title'](),
      description: () => m['dashboard.workspaceCopy.workspaceStepCopy.name.description'](),
    },
    [DASHBOARD_WORKSPACE_STEPS.PICTURE]: {
      title: () => m['dashboard.workspaceCopy.workspaceStepCopy.picture.title'](),
      description: () => m['dashboard.workspaceCopy.workspaceStepCopy.picture.description'](),
    },
    [DASHBOARD_WORKSPACE_STEPS.PLAN]: {
      title: () => m['dashboard.workspaceCopy.workspaceStepCopy.plan.title'](),
      description:
        () => m['dashboard.workspaceCopy.workspaceStepCopy.plan.description'](),
    },
  }

export const dashboardWorkspaceStepLabel = (at: number, of: number): string =>
  m['dashboard.workspaceCopy.workspaceStepLabel']({ at, of })

export const DASHBOARD_WORKSPACE_CREATE_ACTION = (): string =>
  m['dashboard.workspaceCopy.workspaceCreateAction']()

export const DASHBOARD_WORKSPACE_CREATE_ACTION_ID: string = 'create-workspace'

export const DASHBOARD_WORKSPACE_CREATE_FRAME = (): string =>
  m['dashboard.workspaceCopy.workspaceCreateFrame']()

export const DASHBOARD_WORKSPACE_NAME_LABEL = (): string =>
  m['dashboard.workspaceCopy.workspaceNameLabel']()

export const DASHBOARD_WORKSPACE_NAME_PLACEHOLDER = (): string =>
  m['dashboard.workspaceCopy.workspaceNamePlaceholder']()

export const DASHBOARD_WORKSPACE_CONTINUE = (): string =>
  m['dashboard.workspaceCopy.workspaceContinue']()

export const DASHBOARD_WORKSPACE_BACK = (): string => m['dashboard.workspaceCopy.workspaceBack']()

export const DASHBOARD_WORKSPACE_CREATED_TITLE = (): string =>
  m['dashboard.workspaceCopy.workspaceCreatedTitle']()

export const dashboardWorkspaceCreatedLine = (name: string): string =>
  m['dashboard.workspaceCopy.workspaceCreatedLine']({ name })

export const DASHBOARD_WORKSPACE_NOT_CREATED = (): string =>
  m['dashboard.workspaceCopy.workspaceNotCreated']()

export const DASHBOARD_WORKSPACE_WELCOME_ACTION = (): string =>
  m['dashboard.workspaceCopy.workspaceWelcomeAction']()

export const DASHBOARD_WORKSPACE_NOT_SAVED = (): string =>
  m['dashboard.workspaceCopy.workspaceNotSaved']()

export const DASHBOARD_PICTURE_LABEL = (): string => m['dashboard.workspaceCopy.pictureLabel']()

export const DASHBOARD_PICTURE_CHOOSE = (): string => m['dashboard.workspaceCopy.pictureChoose']()

export const DASHBOARD_PICTURE_CHANGE = (): string => m['dashboard.workspaceCopy.pictureChange']()

export const DASHBOARD_PICTURE_REMOVE = (): string => m['dashboard.workspaceCopy.pictureRemove']()

export const DASHBOARD_PICTURE_STEP_HINT = (): string =>
  m['dashboard.workspaceCopy.pictureStepHint']()

export const DASHBOARD_WORKSPACE_PICTURE_HINT = (): string =>
  m['dashboard.workspaceCopy.workspacePictureHint']()

export const DASHBOARD_PICTURE_SAVED_TITLE = (): string =>
  m['dashboard.workspaceCopy.pictureSavedTitle']()

export const DASHBOARD_PICTURE_REMOVED_TITLE = (): string =>
  m['dashboard.workspaceCopy.pictureRemovedTitle']()

export const DASHBOARD_PICTURE_NOT_SAVED = (): string =>
  m['dashboard.workspaceCopy.pictureNotSaved']()

export const DASHBOARD_WORKSPACE_PICTURE_SAVED_LINE = (): string =>
  m['dashboard.workspaceCopy.workspacePictureSavedLine']()

export const DASHBOARD_WORKSPACE_PICTURE_REMOVED_LINE = (): string =>
  m['dashboard.workspaceCopy.workspacePictureRemovedLine']()

export const DASHBOARD_WORKSPACE_ID_LABEL = (): string =>
  m['dashboard.workspaceCopy.workspaceIdLabel']()

export const DASHBOARD_WORKSPACE_ID_HINT = (): string =>
  m['dashboard.workspaceCopy.workspaceIdHint']()

export const DASHBOARD_WORKSPACE_ID_COPY = (): string =>
  m['dashboard.workspaceCopy.workspaceIdCopy']()

export const DASHBOARD_WORKSPACE_PAY_ACTION = (): string =>
  m['dashboard.workspaceCopy.workspacePayAction']()

export const DASHBOARD_WORKSPACE_PLAN_LABEL = (): string =>
  m['dashboard.workspaceCopy.workspacePlanLabel']()

export const DASHBOARD_WORKSPACE_PLAN_UNSOLD = (): string =>
  m['dashboard.workspaceCopy.workspacePlanUnsold']()

export const DASHBOARD_WORKSPACE_PLAN_FAILED = (): string =>
  m['dashboard.workspaceCopy.workspacePlanFailed']()

export const DASHBOARD_WORKSPACE_UNPAID_CAPTION = (): string =>
  m['dashboard.workspaceCopy.workspaceUnpaidCaption']()

export const DASHBOARD_PLAN_GATE_POLL_MS: number = 4000

export const dashboardPlanGateTitle = (name: string): string =>
  m['dashboard.workspaceCopy.planGateTitle']({ name })

export const DASHBOARD_PLAN_GATE_DESCRIPTION = (): string =>
  m['dashboard.workspaceCopy.planGateDescription']()

export const DASHBOARD_PLAN_GATE_WAIT = (): string => m['dashboard.workspaceCopy.planGateWait']()

export const DASHBOARD_PLAN_GATE_MEMBER = (): string =>
  m['dashboard.workspaceCopy.planGateMember']()

export const DASHBOARD_PLAN_GATE_CLOSE = (): string => m['dashboard.workspaceCopy.planGateClose']()

export const DASHBOARD_PLAN_GATE_OTHERS = (): string =>
  m['dashboard.workspaceCopy.planGateOthers']()

export const DASHBOARD_PLAN_GATE_NOT_OPENED = (): string =>
  m['dashboard.workspaceCopy.planGateNotOpened']()

export const DASHBOARD_PLAN_GATE_NOT_CLOSED = (): string =>
  m['dashboard.workspaceCopy.planGateNotClosed']()

export const DASHBOARD_PLAN_GATE_CLOSED_TITLE = (): string =>
  m['dashboard.workspaceCopy.planGateClosedTitle']()

export const DASHBOARD_PLAN_GATE_CLOSED_LINE = (): string =>
  m['dashboard.workspaceCopy.planGateClosedLine']()

export const dashboardPlanGateCloseTitle = (name: string): string =>
  m['dashboard.workspaceCopy.planGateCloseTitle']({ name })

export const DASHBOARD_PLAN_GATE_CLOSE_DESCRIPTION = (): string =>
  m['dashboard.workspaceCopy.planGateCloseDescription']()

export const DASHBOARD_WORKSPACE_ARRIVING_TITLE = (): string =>
  m['dashboard.workspaceCopy.workspaceArrivingTitle']()

export const DASHBOARD_WORKSPACE_ARRIVING_DESCRIPTION = (): string =>
  m['dashboard.workspaceCopy.workspaceArrivingDescription']()

export const DASHBOARD_WORKSPACE_ARRIVING_WAIT = (): string =>
  m['dashboard.workspaceCopy.workspaceArrivingWait']()

export const dashboardWorkspaceArrivingLeave = (name: string): string =>
  m['dashboard.workspaceCopy.workspaceArrivingLeave']({ name })

export const DASHBOARD_WORKSPACE_ARRIVING_LATER = (): string =>
  m['dashboard.workspaceCopy.workspaceArrivingLater']()

export const DASHBOARD_WORKSPACE_ARRIVING_LEFT_MS: number = 15 * 60_000

export const dashboardWorkspaceReadyLine = (name: string): string =>
  m['dashboard.workspaceCopy.workspaceReadyLine']({ name })
