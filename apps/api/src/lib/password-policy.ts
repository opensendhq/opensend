import { PASSWORD_RULES } from '#api/constants/auth'
import type { PasswordRule } from '#api/types/types/auth'

export const unmetPasswordRules = (password: string): PasswordRule[] =>
  PASSWORD_RULES.filter((rule) => !rule.satisfiedBy(password))
