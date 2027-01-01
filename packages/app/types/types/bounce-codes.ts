import type { BounceAgains, BounceReceivers } from '@/types/interfaces/bounce-codes'

export type BounceAgain = BounceAgains[keyof BounceAgains]

export type BounceReceiver = BounceReceivers[keyof BounceReceivers]
