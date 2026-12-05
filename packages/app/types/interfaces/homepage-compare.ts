export interface HomepageRivalOption {
  plan: string
  cents: number
  emails: number
  extraCents: number
}

export interface HomepageRivalContacts {
  cents: number
  contacts: number
}

export interface HomepageRival {
  id: string
  name: string
  source: string
  freeEmails: number
  freeContacts: number
  floor: boolean
  options: HomepageRivalOption[]
  contacts: HomepageRivalContacts[]
}

export interface HomepageCompared {
  rival: HomepageRival
  emails: number
  oursCents: number
  theirsCents: number
  saving: number
  contacts: number
  marketingCents: number | null
  billCents: number | null
  billSaving: number | null
}

export interface HomepageCompareProps {
  emails: number
}

export interface HomepagePriceRival {
  id: string
  name: string
  cents: number
  floor: boolean
}

export interface HomepagePriceRow {
  id: string
  plan: string
  emails: number
  contacts: number
  oursCents: number
  saving: number
  lead: HomepageCompared
  rivals: HomepagePriceRival[]
}

export interface HomepagePriceBarProps {
  name: string
  amount: string
  share: number
  ours?: boolean
}
