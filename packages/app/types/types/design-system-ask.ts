import type {
  DashboardAskChangeStates,
  DashboardStatusBarProps,
  DesignSystemAskReplies,
} from '@/types/interfaces/design-system-ask'

export type DesignSystemAskReply = DesignSystemAskReplies[keyof DesignSystemAskReplies]

export type DashboardAskChangeState = DashboardAskChangeStates[keyof DashboardAskChangeStates]

export type DashboardAskButtonProps = DashboardStatusBarProps
