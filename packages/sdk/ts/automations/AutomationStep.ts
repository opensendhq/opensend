import type { AutomationAddStep } from '@/ts/automations/AutomationAddStep'
import type { AutomationBranchStep } from '@/ts/automations/AutomationBranchStep'
import type { AutomationExitStep } from '@/ts/automations/AutomationExitStep'
import type { AutomationFieldStep } from '@/ts/automations/AutomationFieldStep'
import type { AutomationRemoveStep } from '@/ts/automations/AutomationRemoveStep'
import type { AutomationReplyStep } from '@/ts/automations/AutomationReplyStep'
import type { AutomationSendStep } from '@/ts/automations/AutomationSendStep'
import type { AutomationWaitStep } from '@/ts/automations/AutomationWaitStep'
import type { AutomationWebhookStep } from '@/ts/automations/AutomationWebhookStep'

export type AutomationStep =
    | AutomationSendStep
    | AutomationWaitStep
    | AutomationBranchStep
    | AutomationAddStep
    | AutomationRemoveStep
    | AutomationFieldStep
    | AutomationWebhookStep
    | AutomationExitStep
    | AutomationReplyStep