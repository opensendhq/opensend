import type { AmazonSesPlanPrice } from '@/types/interfaces/sending-prices'
import type {
  SesCountField,
  SesCountTexts,
  SesLineId,
  SesSwitches,
  SesSwitchField,
  SesUsage,
  SesWay,
} from '@/types/types/site-tool-ses-cost-calculator'
import type { HomepageIcon } from '@/types/types/homepage'

export interface SesWays {
  NONE: 'none'
  ESSENTIALS: 'essentials'
  PRO: 'pro'
  ENTERPRISE: 'enterprise'
}

export interface SesLineIds {
  PLAN: 'plan'
  SENT: 'sent'
  DATA: 'data'
  FREE: 'free'
  RECEIVED: 'received'
  PIECES: 'pieces'
  ENDPOINTS: 'endpoints'
  STANDARD: 'standard'
  MANAGED: 'managed'
  DELIVERABILITY: 'deliverability'
  GLOBAL_DELIVERABILITY: 'global-deliverability'
  GLOBAL_ENDPOINTS: 'global-endpoints'
  TENANTS: 'tenants'
  AUTO_VALIDATION: 'auto-validation'
  VALIDATION: 'validation'
}

export interface SesCountFields {
  SENT: 'sent'
  SENT_KILOBYTES: 'sentKilobytes'
  RECEIVED: 'received'
  RECEIVED_KILOBYTES: 'receivedKilobytes'
  OPEN_ENDPOINTS: 'openEndpoints'
  STANDARD_ADDRESSES: 'standardAddresses'
  TENANTS: 'tenants'
  VALIDATIONS: 'validations'
}

export interface SesSwitchFields {
  MAIL_MANAGER: 'mailManager'
  MANAGED_ADDRESSES: 'managedAddresses'
  DELIVERABILITY: 'deliverability'
  GLOBAL_DELIVERABILITY: 'globalDeliverability'
  GLOBAL_ENDPOINTS: 'globalEndpoints'
  AUTO_VALIDATION: 'autoValidation'
  FREE_TIER: 'freeTier'
}

export interface SesAllowance {
  validations: number
  tenants: number
  endpoints: number
}

export interface SesPlanRules {
  price: AmazonSesPlanPrice | null
  covers: SesLineId[]
  allowance: SesAllowance
}

export interface SesTierPart {
  emails: number
  perThousand: number
}

export interface SesLine {
  id: SesLineId
  amount: number
  covered: boolean
}

export interface SesBill {
  way: SesWay
  lines: SesLine[]
  total: number
}

export interface SesWayFace {
  way: SesWay
  icon: HomepageIcon
  label: () => string
}

export interface SesCountFace {
  id: SesCountField
  label: () => string
  hint?: () => string
  placeholder: () => string
}

export interface SesSwitchFace {
  id: SesSwitchField
  label: () => string
  hint: () => string
}

export interface SesCostCalculator {
  texts: SesCountTexts
  switches: SesSwitches
  usage: SesUsage | null
  unread: SesCountField[]
  bills: SesBill[]
  cheapest: SesWay
  shown: SesWay
  setText: (id: SesCountField, text: string) => void
  setSwitch: (id: SesSwitchField, on: boolean) => void
  setWay: (way: SesWay) => void
}

export interface SesCostCalculatorPartProps {
  tool: SesCostCalculator
}

export interface SesCostCalculatorCountProps extends SesCostCalculatorPartProps {
  face: SesCountFace
}

export interface SesCostCalculatorSwitchProps extends SesCostCalculatorPartProps {
  face: SesSwitchFace
}

export interface SesCostCalculatorBillProps {
  bill: SesBill
  usage: SesUsage
}

export interface SesCostCalculatorHereProps {
  sent: number
}

export interface SesCostCalculatorSumProps {
  label: string
  value: string
}
