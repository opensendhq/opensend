import type { PASSWORD_RULE_IDS } from '#api/constants/auth'

export type PasswordRuleId = (typeof PASSWORD_RULE_IDS)[keyof typeof PASSWORD_RULE_IDS]

export type PasswordRule = {
  id: PasswordRuleId
  label: string
  satisfiedBy: (password: string) => boolean
}
