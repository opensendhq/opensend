import type { PasswordRule } from '#api/types/types/auth'
import type { PasswordRuleIds } from '#api/types/interfaces/auth'

export const MIN_PASSWORD_LENGTH: number = 8

export const MAX_PASSWORD_LENGTH: number = 128

export const MIN_PASSWORD_MESSAGE: string = `At least ${MIN_PASSWORD_LENGTH} characters`

export const PASSWORD_RULE_IDS: PasswordRuleIds = {
  LENGTH: 'length',
  LOWERCASE: 'lowercase',
  UPPERCASE: 'uppercase',
  NUMBER: 'number',
  SPECIAL: 'special',
}

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: PASSWORD_RULE_IDS.LENGTH,
    label: MIN_PASSWORD_MESSAGE,
    satisfiedBy: (password) => password.length >= MIN_PASSWORD_LENGTH,
  },
  {
    id: PASSWORD_RULE_IDS.LOWERCASE,
    label: 'A lowercase letter',
    satisfiedBy: (password) => /[a-z]/.test(password),
  },
  {
    id: PASSWORD_RULE_IDS.UPPERCASE,
    label: 'An uppercase letter',
    satisfiedBy: (password) => /[A-Z]/.test(password),
  },
  {
    id: PASSWORD_RULE_IDS.NUMBER,
    label: 'A number',
    satisfiedBy: (password) => /[0-9]/.test(password),
  },
  {
    id: PASSWORD_RULE_IDS.SPECIAL,
    label: 'A special character',
    satisfiedBy: (password) => /[^A-Za-z0-9]/.test(password),
  },
]
