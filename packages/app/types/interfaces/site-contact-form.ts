import type { DashboardSupportTopic } from '@repo/api/types/types/dashboard-support'
import type { HomepageIcon } from '@/types/types/homepage'
import type { FormEvent } from 'react'

export interface SiteContactTopic {
  value: DashboardSupportTopic
  icon: HomepageIcon
  label: () => string
}

export interface SiteContactProblems {
  name: string
  email: string
  message: string
}

export interface SiteContactDraft {
  name: string
  email: string
  message: string
}

export interface SiteContactFormState {
  topic: DashboardSupportTopic
  name: string
  email: string
  message: string
  trap: string
  problems: SiteContactProblems
  failure: string
  busy: boolean
  sentTo: string
  closed: boolean
  address: string | null
  botCheck: string | null
  botRound: number
  setTopic: (value: string) => void
  setName: (value: string) => void
  setEmail: (value: string) => void
  setMessage: (value: string) => void
  setTrap: (value: string) => void
  setBotToken: (token: string) => void
  submit: (event: FormEvent<HTMLFormElement>) => void
  again: () => void
}

export interface SiteContactFormProps {
  className?: string
}

export interface SiteContactSentProps {
  address: string
  onAgain: () => void
}

export interface SiteContactOffProps {
  address: string | null
}
