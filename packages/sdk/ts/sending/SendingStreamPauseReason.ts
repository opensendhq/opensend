import type { SendingStreamPauseReasons } from '@/data/constants/Sending'

export type SendingStreamPauseReason = SendingStreamPauseReasons[keyof SendingStreamPauseReasons]