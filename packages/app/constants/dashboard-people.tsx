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
import { m } from '@repo/messages/paraglide/messages'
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

export const DASHBOARD_PEOPLE_TAB_ITEMS = (): PageTabItem<DashboardPeopleTab>[] => [
  {
    value: DASHBOARD_PEOPLE_TABS.AUDIENCES,
    label: m['dashboard.people.tabItems.audiences.label'](),
    icon: UsersThree,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.AUDIENCES),
  },
  {
    value: DASHBOARD_PEOPLE_TABS.CONTACTS,
    label: m['dashboard.people.tabItems.contacts.label'](),
    icon: AddressBook,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.CONTACTS),
  },
  {
    value: DASHBOARD_PEOPLE_TABS.TOPICS,
    label: m['dashboard.people.tabItems.topics.label'](),
    icon: Tag,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.TOPICS),
  },
  {
    value: DASHBOARD_PEOPLE_TABS.PROPERTIES,
    label: m['dashboard.people.tabItems.properties.label'](),
    icon: SlidersHorizontal,
    href: dashboardPeoplePath(DASHBOARD_PEOPLE_TABS.PROPERTIES),
  },
]

export const DASHBOARD_TOPIC_START_LABELS: Record<DashboardTopicChoice, () => string> = {
  [DASHBOARD_TOPIC_CHOICES.OPT_IN]: () => m['dashboard.people.topicStartLabels.optIn'](),
  [DASHBOARD_TOPIC_CHOICES.OPT_OUT]: () => m['dashboard.people.topicStartLabels.optOut'](),
}

export const DASHBOARD_TOPIC_SEEN_LABELS: Record<DashboardTopicVisibility, () => string> = {
  [DASHBOARD_TOPIC_VISIBILITIES.PUBLIC]: () => m['dashboard.people.topicSeenLabels.public'](),
  [DASHBOARD_TOPIC_VISIBILITIES.PRIVATE]: () => m['dashboard.people.topicSeenLabels.private'](),
}

export const DASHBOARD_PROPERTY_TYPE_LABELS: Record<DashboardPropertyType, () => string> = {
  [DASHBOARD_PROPERTY_TYPES.STRING]: () => m['dashboard.people.propertyTypeLabels.string'](),
  [DASHBOARD_PROPERTY_TYPES.NUMBER]: () => m['dashboard.people.propertyTypeLabels.number'](),
  [DASHBOARD_PROPERTY_TYPES.BOOLEAN]: () => m['dashboard.people.propertyTypeLabels.boolean'](),
}

export const DASHBOARD_PROPERTY_HINTS: Record<DashboardPropertyType, () => string> = {
  [DASHBOARD_PROPERTY_TYPES.STRING]: () => m['dashboard.people.propertyHints.string'](),
  [DASHBOARD_PROPERTY_TYPES.NUMBER]: () => m['dashboard.people.propertyHints.number'](),
  [DASHBOARD_PROPERTY_TYPES.BOOLEAN]: () => m['dashboard.people.propertyHints.boolean'](),
}

export const DASHBOARD_TOPICS_BLANK = (): DataTableSlot => ({
  icon: Megaphone,
  title: m['dashboard.people.topicsBlank.title'](),
  description: m['dashboard.people.topicsBlank.description'](),
})

export const DASHBOARD_PROPERTIES_BLANK = (): DataTableSlot => ({
  icon: UsersThree,
  title: m['dashboard.people.propertiesBlank.title'](),
  description: m['dashboard.people.propertiesBlank.description'](),
})

export const DASHBOARD_TOPIC_COLUMNS = (): DataColumn<DashboardTopicItem>[] => [
  {
    id: 'name',
    header: m['dashboard.people.topicColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'description',
    header: m['dashboard.people.topicColumns.description.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.description,
  },
  {
    id: 'start',
    header: m['dashboard.people.topicColumns.start.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.start,
  },
  {
    id: 'seen',
    header: m['dashboard.people.topicColumns.seen.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.seen,
  },
  {
    id: 'added',
    header: m['dashboard.people.topicColumns.added.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.added,
  },
]

export const DASHBOARD_PROPERTY_COLUMNS = (): DataColumn<DashboardPropertyItem>[] => [
  {
    id: 'key',
    header: m['dashboard.people.propertyColumns.key.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.key,
  },
  {
    id: 'type',
    header: m['dashboard.people.propertyColumns.type.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.type,
  },
  {
    id: 'fallback',
    header: m['dashboard.people.propertyColumns.fallback.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.fallback,
  },
  {
    id: 'added',
    header: m['dashboard.people.propertyColumns.added.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.added,
  },
]

export const topicItemOf = (topic: DashboardApiTopic): DashboardTopicItem => ({
  id: topic.id,
  name: topic.name,
  description: topic.description,
  start: DASHBOARD_TOPIC_START_LABELS[topic.defaultSubscription]?.(),
  seen: DASHBOARD_TOPIC_SEEN_LABELS[topic.visibility]?.(),
  added: dashboardDay(topic.createdAt),
})

export const propertyItemOf = (property: DashboardApiProperty): DashboardPropertyItem => ({
  id: property.id,
  key: property.key,
  type: DASHBOARD_PROPERTY_TYPE_LABELS[property.type]?.(),
  fallback:
    property.fallback === null
      ? m['dashboard.people.propertyItemOf.fallback']()
      : String(property.fallback),
  added: dashboardDay(property.createdAt),
})

export const DASHBOARD_TOPIC_START_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_TOPIC_CHOICES.OPT_IN,
    label: m['dashboard.people.topicStartOptions.optIn.label'](),
    description: '',
  },
  {
    value: DASHBOARD_TOPIC_CHOICES.OPT_OUT,
    label: m['dashboard.people.topicStartOptions.optOut.label'](),
    description: '',
  },
]

export const DASHBOARD_TOPIC_SEEN_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
    label: m['dashboard.people.topicSeenOptions.public.label'](),
    description: '',
  },
  {
    value: DASHBOARD_TOPIC_VISIBILITIES.PRIVATE,
    label: m['dashboard.people.topicSeenOptions.private.label'](),
    description: '',
  },
]

export const DASHBOARD_PROPERTY_TYPE_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_PROPERTY_TYPES.STRING,
    label: m['dashboard.people.propertyTypeOptions.string.label'](),
    description: '',
  },
  {
    value: DASHBOARD_PROPERTY_TYPES.NUMBER,
    label: m['dashboard.people.propertyTypeOptions.number.label'](),
    description: '',
  },
  {
    value: DASHBOARD_PROPERTY_TYPES.BOOLEAN,
    label: m['dashboard.people.propertyTypeOptions.boolean.label'](),
    description: '',
  },
]

export const dashboardTopicFields = (topic?: DashboardApiTopic): DashboardCreateField[] => [
  {
    id: 'name',
    label: m['dashboard.people.topicFields.0.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.topicFields.0.placeholder'](),
    required: true,
    initial: topic?.name,
  },
  {
    id: 'description',
    label: m['dashboard.people.topicFields.1.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.topicFields.1.placeholder'](),
    initial: topic?.description,
  },
  ...(topic
    ? []
    : [
        {
          id: 'defaultSubscription',
          label: m['dashboard.people.topicFields.2.defaultSubscription.label'](),
          kind: DASHBOARD_FIELD_KINDS.SELECT,
          options: DASHBOARD_TOPIC_START_OPTIONS(),
        },
      ]),
  {
    id: 'visibility',
    label: m['dashboard.people.topicFields.3.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_TOPIC_SEEN_OPTIONS(),
    initial: topic?.visibility,
  },
]

export const DASHBOARD_PROPERTY_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'key',
    label: m['dashboard.people.propertyFields.key.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.propertyFields.key.placeholder'](),
    required: true,
  },
  {
    id: 'type',
    label: m['dashboard.people.propertyFields.type.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_PROPERTY_TYPE_OPTIONS(),
  },
  {
    id: 'fallback',
    label: m['dashboard.people.propertyFields.fallback.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.propertyFields.fallback.placeholder'](),
  },
]

export const dashboardFallbackFields = (property: DashboardApiProperty): DashboardCreateField[] => [
  {
    id: 'fallback',
    label: m['dashboard.people.fallbackFields.fallback.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.fallbackFields.fallback.placeholder'](),
    initial: property.fallback === null ? '' : String(property.fallback),
  },
]

export const DASHBOARD_PROPERTY_SET_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'key',
    label: m['dashboard.people.propertySetFields.key.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.propertySetFields.key.placeholder'](),
    required: true,
  },
  {
    id: 'value',
    label: m['dashboard.people.propertySetFields.value.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.propertySetFields.value.placeholder'](),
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

export const DASHBOARD_PEOPLE_BLANK = (): DataTableSlot => ({
  icon: UsersThree,
  title: m['dashboard.people.blank.title'](),
  description: m['dashboard.people.blank.description'](),
})

export const DASHBOARD_PEOPLE_COLUMNS = (): DataColumn<DashboardContact>[] => [
  ...DASHBOARD_CONTACT_COLUMNS().slice(0, -1),
  {
    id: 'audiences',
    header: m['dashboard.people.columns.1.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.audiences,
  },
  ...DASHBOARD_CONTACT_COLUMNS().slice(-1),
]

export const DASHBOARD_PEOPLE_NO_AUDIENCE = (): DesignSystemOption => ({
  value: DASHBOARD_FIELD_NONE,
  label: m['dashboard.people.noAudience.label'](),
  description: '',
})

export const DASHBOARD_PEOPLE_ANY_AUDIENCE = (): DesignSystemOption => ({
  value: DASHBOARD_FILTER_ALL,
  label: m['dashboard.people.anyAudience.label'](),
  description: '',
})

export const dashboardAudienceOptions = (
  audiences: readonly DashboardApiAudience[],
): DesignSystemOption[] =>
  audiences.map((audience) => ({ value: audience.id, label: audience.name, description: '' }))

export const dashboardPersonFields = (
  audiences: readonly DashboardApiAudience[],
): DashboardCreateField[] => [
  {
    id: 'email',
    label: m['dashboard.people.personFields.email.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.personFields.email.placeholder'](),
    required: true,
  },
  {
    id: 'firstName',
    label: m['dashboard.people.personFields.firstName.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.personFields.firstName.placeholder'](),
  },
  {
    id: 'lastName',
    label: m['dashboard.people.personFields.lastName.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.personFields.lastName.placeholder'](),
  },
  {
    id: 'audienceId',
    label: m['dashboard.people.personFields.audienceId.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: [DASHBOARD_PEOPLE_NO_AUDIENCE(), ...dashboardAudienceOptions(audiences)],
  },
]

export const dashboardRenameFields = (name: string): DashboardCreateField[] => [
  {
    id: 'name',
    label: m['dashboard.people.renameFields.name.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.people.renameFields.name.placeholder'](),
    required: true,
    initial: name,
  },
]

export const dashboardUnsubscribeReasonLine = (reason: DashboardUnsubscribeReason): string =>
  m['dashboard.people.unsubscribeReasonLine']({
    unsubscribeReasonLabels: DASHBOARD_UNSUBSCRIBE_REASON_LABELS[reason],
  })

export const dashboardPersonFacts = (contact: DashboardApiContact): PropertyListItem[] => [
  {
    id: 'email',
    label: m['dashboard.people.personFacts.email.label'](),
    value: contact.email,
    copy: contact.email,
  },
  {
    id: 'name',
    label: m['dashboard.people.personFacts.name.label'](),
    value:
      [contact.firstName, contact.lastName].filter(Boolean).join(' ') ||
      m['dashboard.people.personFacts.name.value'](),
  },
  {
    id: 'added',
    label: m['dashboard.people.personFacts.added.label'](),
    value: dashboardMoment(contact.createdAt),
  },
  {
    id: 'left',
    label: m['dashboard.people.personFacts.left.label'](),
    value: contact.unsubscribedAt
      ? dashboardMoment(contact.unsubscribedAt)
      : m['dashboard.people.personFacts.left.value'](),
  },
  {
    id: 'id',
    label: m['dashboard.people.personFacts.id.label'](),
    value: contact.id,
    copy: contact.id,
    field: true,
  },
]
