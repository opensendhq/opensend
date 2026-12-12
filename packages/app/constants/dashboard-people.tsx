import {
  DASHBOARD_CONTACT_COLUMNS,
  DASHBOARD_FIELD_KINDS,
  DASHBOARD_FIELD_NONE,
  DASHBOARD_FILTER_ALL,
} from '@/constants/dashboard-lists'
import type {
  DashboardContact,
  DashboardCreateField,
} from '@/types/interfaces/dashboard-lists'
import type {
  DashboardApiAudience,
  DashboardApiContact,
  DashboardApiProperty,
  DashboardApiTopic,
} from '@/types/types/dashboard-api'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type {
  DashboardPeopleTabs,
  DashboardPropertyItem,
  DashboardTopicItem,
} from '@/types/interfaces/dashboard-people'
import type { DashboardPeopleTab } from '@/types/types/dashboard-people'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { DataColumn, DataTableSlot, PageTabItem } from '@repo/ui/types/types/ui'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { AddressBook, Megaphone, SlidersHorizontal, Tag, UsersThree } from '@phosphor-icons/react'
import {
  DASHBOARD_BOOLEAN_WORDS,
  DASHBOARD_NUMBER_TEXT,
  DASHBOARD_PROPERTY_TYPES,
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
  DASHBOARD_UNSUBSCRIBE_REASON_LABELS,
} from '@repo/api/constants/dashboard-people'
import type {
  DashboardPropertyType,
  DashboardTopicChoice,
  DashboardTopicVisibility,
  DashboardUnsubscribeReason,
} from '@repo/api/types/types/dashboard-people'
import { dashboardDay, dashboardMoment } from '@/lib/dashboard-format'

export const DASHBOARD_PEOPLE_TABS: DashboardPeopleTabs = {
  AUDIENCES: 'audiences',
  CONTACTS: 'contacts',
  TOPICS: 'topics',
  PROPERTIES: 'properties',
}

export const DASHBOARD_PEOPLE_TAB_PARAM: string = 'tab'

export const DASHBOARD_PEOPLE_AUDIENCES_LIMIT: number = 100

export const DASHBOARD_PEOPLE_MISSING_CODE: string = 'NOT_FOUND'

export const dashboardPeoplePath = (tab: DashboardPeopleTab): string =>
  tab === DASHBOARD_PEOPLE_TABS.AUDIENCES
    ? dashboardPath(DASHBOARD_SCREENS.AUDIENCES)
    : `${dashboardPath(DASHBOARD_SCREENS.AUDIENCES)}?${DASHBOARD_PEOPLE_TAB_PARAM}=${tab}`

export const DASHBOARD_PEOPLE_TAB_ITEMS: PageTabItem<DashboardPeopleTab>[] = [
  {
    value: DASHBOARD_PEOPLE_TABS.AUDIENCES,
    label: 'Audiences',
    icon: UsersThree,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.AUDIENCES),
  },
  {
    value: DASHBOARD_PEOPLE_TABS.CONTACTS,
    label: 'Contacts',
    icon: AddressBook,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.CONTACTS),
  },
  {
    value: DASHBOARD_PEOPLE_TABS.TOPICS,
    label: 'Topics',
    icon: Tag,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.TOPICS),
  },
  {
    value: DASHBOARD_PEOPLE_TABS.PROPERTIES,
    label: 'Properties',
    icon: SlidersHorizontal,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.PROPERTIES),
  },
]

export const DASHBOARD_TOPIC_START_LABELS: Record<DashboardTopicChoice, string> = {
  [DASHBOARD_TOPIC_CHOICES.OPT_IN]: 'Unless they say no',
  [DASHBOARD_TOPIC_CHOICES.OPT_OUT]: 'Only after they say yes',
}

export const DASHBOARD_TOPIC_SEEN_LABELS: Record<DashboardTopicVisibility, string> = {
  [DASHBOARD_TOPIC_VISIBILITIES.PUBLIC]: 'Every reader',
  [DASHBOARD_TOPIC_VISIBILITIES.PRIVATE]: 'Only who chose it',
}

export const DASHBOARD_PROPERTY_TYPE_LABELS: Record<DashboardPropertyType, string> = {
  [DASHBOARD_PROPERTY_TYPES.STRING]: 'Text',
  [DASHBOARD_PROPERTY_TYPES.NUMBER]: 'Number',
  [DASHBOARD_PROPERTY_TYPES.BOOLEAN]: 'True or false',
}

export const DASHBOARD_PROPERTY_HINTS: Record<DashboardPropertyType, string> = {
  [DASHBOARD_PROPERTY_TYPES.STRING]: 'This property takes text.',
  [DASHBOARD_PROPERTY_TYPES.NUMBER]: 'This property takes a number, like 3.',
  [DASHBOARD_PROPERTY_TYPES.BOOLEAN]: 'This property takes true or false.',
}

export const DASHBOARD_TOPICS_BLANK: DataTableSlot = {
  icon: Megaphone,
  title: 'No topics yet',
  description: 'Let readers choose their mail.',
}

export const DASHBOARD_PROPERTIES_BLANK: DataTableSlot = {
  icon: UsersThree,
  title: 'No properties yet',
  description: 'Name a value contacts hold.',
}

export const DASHBOARD_TOPIC_COLUMNS: DataColumn<DashboardTopicItem>[] = [
  { id: 'name', header: 'Topic', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'description',
    header: 'About',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.description,
  },
  { id: 'start', header: 'People get it', kind: DATA_CELL_KINDS.TEXT, cell: (row) => row.start },
  {
    id: 'seen',
    header: 'Shown to',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.seen,
  },
  { id: 'added', header: 'Added', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.added },
]

export const DASHBOARD_PROPERTY_COLUMNS: DataColumn<DashboardPropertyItem>[] = [
  { id: 'key', header: 'Key', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.key },
  { id: 'type', header: 'Type', kind: DATA_CELL_KINDS.TEXT, cell: (row) => row.type },
  { id: 'fallback', header: 'Fallback', kind: DATA_CELL_KINDS.TEXT, cell: (row) => row.fallback },
  { id: 'added', header: 'Added', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.added },
]

export const topicItemOf = (topic: DashboardApiTopic): DashboardTopicItem => ({
  id: topic.id,
  name: topic.name,
  description: topic.description,
  start: DASHBOARD_TOPIC_START_LABELS[topic.defaultSubscription],
  seen: DASHBOARD_TOPIC_SEEN_LABELS[topic.visibility],
  added: dashboardDay(topic.createdAt),
})

export const propertyItemOf = (property: DashboardApiProperty): DashboardPropertyItem => ({
  id: property.id,
  key: property.key,
  type: DASHBOARD_PROPERTY_TYPE_LABELS[property.type],
  fallback: property.fallback === null ? 'None' : String(property.fallback),
  added: dashboardDay(property.createdAt),
})

export const DASHBOARD_TOPIC_START_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_TOPIC_CHOICES.OPT_IN,
    label: 'People get it unless they say no',
    description: '',
  },
  {
    value: DASHBOARD_TOPIC_CHOICES.OPT_OUT,
    label: 'People get it only after they say yes',
    description: '',
  },
]

export const DASHBOARD_TOPIC_SEEN_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_TOPIC_VISIBILITIES.PUBLIC, label: 'Shown to every reader', description: '' },
  {
    value: DASHBOARD_TOPIC_VISIBILITIES.PRIVATE,
    label: 'Shown only to those who chose it',
    description: '',
  },
]

export const DASHBOARD_PROPERTY_TYPE_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_PROPERTY_TYPES.STRING, label: 'Text', description: '' },
  { value: DASHBOARD_PROPERTY_TYPES.NUMBER, label: 'Number', description: '' },
  { value: DASHBOARD_PROPERTY_TYPES.BOOLEAN, label: 'True or false', description: '' },
]

export const dashboardTopicFields = (topic?: DashboardApiTopic): DashboardCreateField[] => [
  {
    id: 'name',
    label: 'Name',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'Product news',
    required: true,
    initial: topic?.name,
  },
  {
    id: 'description',
    label: 'About',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'What we shipped, once a month.',
    initial: topic?.description,
  },
  ...(topic
    ? []
    : [
        {
          id: 'defaultSubscription',
          label: 'Who gets it',
          kind: DASHBOARD_FIELD_KINDS.SELECT,
          options: DASHBOARD_TOPIC_START_OPTIONS,
        },
      ]),
  {
    id: 'visibility',
    label: 'Who sees it',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_TOPIC_SEEN_OPTIONS,
    initial: topic?.visibility,
  },
]

export const DASHBOARD_PROPERTY_FIELDS: DashboardCreateField[] = [
  {
    id: 'key',
    label: 'Key',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'plan',
    required: true,
  },
  {
    id: 'type',
    label: 'Type',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_PROPERTY_TYPE_OPTIONS,
  },
  { id: 'fallback', label: 'Fallback', kind: DASHBOARD_FIELD_KINDS.TEXT, placeholder: 'free' },
]

export const dashboardFallbackFields = (property: DashboardApiProperty): DashboardCreateField[] => [
  {
    id: 'fallback',
    label: 'Fallback',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'free',
    initial: property.fallback === null ? '' : String(property.fallback),
  },
]

export const DASHBOARD_PROPERTY_SET_FIELDS: DashboardCreateField[] = [
  {
    id: 'key',
    label: 'Key',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'plan',
    required: true,
  },
  {
    id: 'value',
    label: 'Value',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'pro',
    required: true,
  },
]

export const propertyValueOf = (
  type: DashboardPropertyType | undefined,
  text: string,
): string | number | boolean | undefined => {
  const value = text.trim()
  if (!type || type === DASHBOARD_PROPERTY_TYPES.STRING) return value
  if (type === DASHBOARD_PROPERTY_TYPES.NUMBER) {
    return DASHBOARD_NUMBER_TEXT.test(value) ? Number(value) : undefined
  }
  return DASHBOARD_BOOLEAN_WORDS[value.toLowerCase()]
}

export const DASHBOARD_PEOPLE_BLANK: DataTableSlot = {
  icon: UsersThree,
  title: 'No contacts yet',
  description: 'Add the first person.',
}

export const DASHBOARD_PEOPLE_COLUMNS: DataColumn<DashboardContact>[] = [
  ...DASHBOARD_CONTACT_COLUMNS.slice(0, -1),
  {
    id: 'audiences',
    header: 'Audiences',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.audiences,
  },
  ...DASHBOARD_CONTACT_COLUMNS.slice(-1),
]

export const DASHBOARD_PEOPLE_NO_AUDIENCE: DesignSystemOption = {
  value: DASHBOARD_FIELD_NONE,
  label: 'No audience',
  description: '',
}

export const DASHBOARD_PEOPLE_ANY_AUDIENCE: DesignSystemOption = {
  value: DASHBOARD_FILTER_ALL,
  label: 'All audiences',
  description: '',
}

export const dashboardAudienceOptions = (
  audiences: readonly DashboardApiAudience[],
): DesignSystemOption[] =>
  audiences.map((audience) => ({ value: audience.id, label: audience.name, description: '' }))

export const dashboardPersonFields = (
  audiences: readonly DashboardApiAudience[],
): DashboardCreateField[] => [
  {
    id: 'email',
    label: 'Email',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'ada@example.com',
    required: true,
  },
  { id: 'firstName', label: 'First name', kind: DASHBOARD_FIELD_KINDS.TEXT, placeholder: 'Ada' },
  { id: 'lastName', label: 'Last name', kind: DASHBOARD_FIELD_KINDS.TEXT, placeholder: 'Lovelace' },
  {
    id: 'audienceId',
    label: 'Audience',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: [DASHBOARD_PEOPLE_NO_AUDIENCE, ...dashboardAudienceOptions(audiences)],
  },
]

export const dashboardRenameFields = (name: string): DashboardCreateField[] => [
  {
    id: 'name',
    label: 'Name',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'Newsletter',
    required: true,
    initial: name,
  },
]

export const dashboardUnsubscribeReasonLine = (reason: DashboardUnsubscribeReason): string =>
  `Reason: ${DASHBOARD_UNSUBSCRIBE_REASON_LABELS[reason]}`

export const dashboardPersonFacts = (contact: DashboardApiContact): PropertyListItem[] => [
  { id: 'email', label: 'Address', value: contact.email, copy: contact.email },
  {
    id: 'name',
    label: 'Name',
    value: [contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Not given',
  },
  { id: 'added', label: 'Added', value: dashboardMoment(contact.createdAt) },
  {
    id: 'left',
    label: 'Unsubscribed',
    value: contact.unsubscribedAt ? dashboardMoment(contact.unsubscribedAt) : 'No',
  },
  { id: 'id', label: 'Contact ID', value: contact.id, copy: contact.id, field: true },
]
