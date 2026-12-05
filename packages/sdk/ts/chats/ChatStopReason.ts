import type { ChatStopReasons } from '@/data/constants/Chats'

export type ChatStopReason = ChatStopReasons[keyof ChatStopReasons]