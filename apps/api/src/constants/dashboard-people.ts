import { DASHBOARD_LIMIT_IDS, DASHBOARD_USAGE_FIELD } from '#api/constants/dashboard'
import type {
  DashboardPropertyTypes,
  DashboardTopicChoices,
  DashboardTopicVisibilities,
  DashboardUnsubscribeReasons,
} from '#api/types/interfaces/dashboard-people'
import type {
  DashboardPropertyType,
  DashboardUnsubscribeReason,
} from '#api/types/types/dashboard-people'

export const DASHBOARD_CONTACTS_FIELD: string = `${DASHBOARD_USAGE_FIELD}.${DASHBOARD_LIMIT_IDS.CONTACTS}`

export const DASHBOARD_TOPIC_CHOICES: DashboardTopicChoices = {
  OPT_IN: 'opt_in',
  OPT_OUT: 'opt_out',
}

export const DASHBOARD_TOPIC_VISIBILITIES: DashboardTopicVisibilities = {
  PUBLIC: 'public',
  PRIVATE: 'private',
}

export const DASHBOARD_PROPERTY_TYPES: DashboardPropertyTypes = {
  STRING: 'string',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
}

export const DASHBOARD_UNSUBSCRIBE_REASONS: DashboardUnsubscribeReasons = {
  TOO_MANY_EMAILS: 'too_many_emails',
  NOT_FOR_ME: 'not_for_me',
  NEVER_SIGNED_UP: 'never_signed_up',
  OTHER: 'other',
}

export const DASHBOARD_UNSUBSCRIBE_REASON_LABELS: Record<DashboardUnsubscribeReason, string> = {
  [DASHBOARD_UNSUBSCRIBE_REASONS.TOO_MANY_EMAILS]: 'I get too many emails',
  [DASHBOARD_UNSUBSCRIBE_REASONS.NOT_FOR_ME]: 'The content is not for me',
  [DASHBOARD_UNSUBSCRIBE_REASONS.NEVER_SIGNED_UP]: 'I never signed up',
  [DASHBOARD_UNSUBSCRIBE_REASONS.OTHER]: 'Something else',
}

export const DASHBOARD_MEMBERSHIP_SEPARATOR: string = '.'

export const DASHBOARD_CONTACT_ID_LENGTH: number = 24

export const DASHBOARD_CONTACT_ID_SALT: string = 'contact\n'

export const DASHBOARD_CONTACT_AUDIENCES_MAX: number = 50

export const DASHBOARD_CONTACT_AUDIENCES_MESSAGE: string = `A contact can be in ${DASHBOARD_CONTACT_AUDIENCES_MAX} audiences at most.`

export const DASHBOARD_MEMBER_CHUNK: number = 100

export const dashboardMembershipId = (audienceId: string, contactId: string): string =>
  `${audienceId}${DASHBOARD_MEMBERSHIP_SEPARATOR}${contactId}`

export const DASHBOARD_PROPERTY_ID_PREFIX: string = 'prop'

export const DASHBOARD_PROPERTY_NAME_MAX: number = 48

export const DASHBOARD_PROPERTIES_MAX: number = 100

export const DASHBOARD_TOPICS_MAX: number = 100

export const DASHBOARD_TOPIC_DESCRIPTION_MAX: number = 300

export const DASHBOARD_TOPIC_FIELD: string = 'topicId'

export const DASHBOARD_TOPICS_FIELD: string = 'topics'

export const DASHBOARD_PROPERTY_WORDS: Record<DashboardPropertyType, string> = {
  [DASHBOARD_PROPERTY_TYPES.STRING]: 'text',
  [DASHBOARD_PROPERTY_TYPES.NUMBER]: 'a number',
  [DASHBOARD_PROPERTY_TYPES.BOOLEAN]: 'true or false',
}

export const DASHBOARD_PROPERTY_SHAPES: Record<DashboardPropertyType, string> = {
  [DASHBOARD_PROPERTY_TYPES.STRING]: 'string',
  [DASHBOARD_PROPERTY_TYPES.NUMBER]: 'number',
  [DASHBOARD_PROPERTY_TYPES.BOOLEAN]: 'boolean',
}

export const DASHBOARD_BOOLEAN_WORDS: Record<string, boolean> = { true: true, false: false }

export const DASHBOARD_NUMBER_TEXT: RegExp = /^-?\d+(\.\d+)?$/

export const dashboardPropertyId = (key: string): string => `${DASHBOARD_PROPERTY_ID_PREFIX}_${key}`

export const dashboardPropertyProblem = (key: string, type: DashboardPropertyType): string =>
  `properties.${key} takes ${DASHBOARD_PROPERTY_WORDS[type]}.`

export const dashboardFallbackProblem = (type: DashboardPropertyType): string =>
  `fallback has to be ${DASHBOARD_PROPERTY_WORDS[type]}, like the property.`
