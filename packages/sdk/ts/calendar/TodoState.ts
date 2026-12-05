import type { TodoStates } from '@/data/constants/Calendar'

export type TodoState = TodoStates[keyof TodoStates]