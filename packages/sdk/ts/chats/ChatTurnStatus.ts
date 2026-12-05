import type { ChatTurnStatuses } from '@/data/constants/Chats'

export type ChatTurnStatus = ChatTurnStatuses[keyof ChatTurnStatuses]