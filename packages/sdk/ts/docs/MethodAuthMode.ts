import type { METHOD_AUTH_MODES } from '@/data/constants/Docs'

export type MethodAuthMode = (typeof METHOD_AUTH_MODES)[keyof typeof METHOD_AUTH_MODES]