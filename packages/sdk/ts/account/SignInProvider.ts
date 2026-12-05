import type { SignInProviders } from '@/data/constants/Account'

export type SignInProvider = SignInProviders[keyof SignInProviders]