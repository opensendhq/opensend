import type { BUILTIN_ROLES } from '@/data/constants/Roles'

export type BuiltinRole = (typeof BUILTIN_ROLES)[keyof typeof BUILTIN_ROLES]