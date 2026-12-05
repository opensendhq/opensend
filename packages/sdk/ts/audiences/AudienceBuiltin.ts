import type { AUDIENCE_BUILTINS } from '@/data/constants/Audiences'

export type AudienceBuiltin = (typeof AUDIENCE_BUILTINS)[keyof typeof AUDIENCE_BUILTINS]