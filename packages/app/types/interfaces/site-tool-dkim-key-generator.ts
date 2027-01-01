import type { DkimKey, DkimNames } from '@/types/interfaces/dkim-key'
import type {
  DkimForm,
  DkimKeyError,
  DkimKeyType,
  DkimNameError,
  DkimServer,
} from '@/types/types/dkim-key'
import type { HomepageIcon } from '@/types/types/homepage'
import type { SiteToolDkimField } from '@/types/types/site-tool-dkim-key-generator'
import type { SiteToolFindingKind } from '@/types/types/site-tools'

export interface SiteToolDkimFields {
  DOMAIN: 'domain'
  SELECTOR: 'selector'
}

export interface SiteToolDkimMade {
  key: DkimKey
  names: DkimNames
  count: number
}

export interface SiteToolDkimState {
  type: DkimKeyType
  domain: string
  selector: string
  domainError: DkimNameError | null
  selectorError: DkimNameError | null
  error: DkimKeyError | null
  making: boolean
  made: SiteToolDkimMade | null
  changed: boolean
  onType: (next: DkimKeyType) => void
  onDomain: (next: string) => void
  onSelector: (next: string) => void
  onLeave: (field: SiteToolDkimField) => void
  onMake: () => SiteToolDkimField | null
  onExample: (id: string) => void
}

export interface SiteToolDkimStateProps {
  state: SiteToolDkimState
}

export interface SiteToolDkimMadeProps {
  made: SiteToolDkimMade
}

export interface SiteToolDkimTypeFace {
  label: () => string
  line: () => string
  kind: SiteToolFindingKind
  title: () => string
  note: (length: number, strings: number) => string
}

export interface SiteToolDkimExample {
  id: string
  label: () => string
  domain: string
  type: DkimKeyType
}

export interface SiteToolDkimFormFace {
  value: DkimForm
  label: () => string
  icon: HomepageIcon
  line: (type: DkimKeyType) => string
}

export interface SiteToolDkimServerFace {
  value: DkimServer
  label: string
  icon: HomepageIcon
}
