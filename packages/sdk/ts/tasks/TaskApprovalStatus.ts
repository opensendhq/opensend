import type { TaskApprovalStatuses } from '@/data/constants/Tasks'

export type TaskApprovalStatus = TaskApprovalStatuses[keyof TaskApprovalStatuses]