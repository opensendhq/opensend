import { DashboardAskBounce } from '@/components/dashboard/dashboard-ask-bounce'
import { DashboardAskDomain } from '@/components/dashboard/dashboard-ask-domain'
import { DashboardAskFallback } from '@/components/dashboard/dashboard-ask-fallback'
import { DashboardAskKey } from '@/components/dashboard/dashboard-ask-key'
import { DashboardAskReport } from '@/components/dashboard/dashboard-ask-report'
import { DESIGN_SYSTEM_ASK_REPLIES } from '@/constants/design-system-ask'
import type { DesignSystemAskReply } from '@/types/types/design-system-ask'
import type { ComponentType } from 'react'

export const DESIGN_SYSTEM_ASK_REPLY_COMPONENTS: Record<DesignSystemAskReply, ComponentType> = {
  [DESIGN_SYSTEM_ASK_REPLIES.BOUNCE]: DashboardAskBounce,
  [DESIGN_SYSTEM_ASK_REPLIES.KEY]: DashboardAskKey,
  [DESIGN_SYSTEM_ASK_REPLIES.DOMAIN]: DashboardAskDomain,
  [DESIGN_SYSTEM_ASK_REPLIES.REPORT]: DashboardAskReport,
  [DESIGN_SYSTEM_ASK_REPLIES.FALLBACK]: DashboardAskFallback,
}
