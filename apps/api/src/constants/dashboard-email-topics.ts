export const DASHBOARD_TOPIC_UNSUBSCRIBED: string = 'unsubscribed'

export const DASHBOARD_TOPIC_OPTED_OUT: string = 'opted out'

export const DASHBOARD_TOPIC_NOT_OPTED_IN: string = 'not opted in'

export const DASHBOARD_TOPIC_PEOPLE_JOINER: string = ', '

export const DASHBOARD_NO_FALLBACKS: Record<string, string> = {}

export const DASHBOARD_STEP_TOPIC_FIELD: string = 'topicId'

export const DASHBOARD_PROBLEM_TOPIC: string = 'There is no topic with that id.'

export const DASHBOARD_STEP_TOPIC_GONE: string = 'Skipped, because the topic of this email is gone.'

export const dashboardTopicPerson = (address: string, reason: string): string =>
  `${address} (${reason})`

export const dashboardTopicLeftOut = (topic: string, people: string): string =>
  `Left out by the topic ${topic}: ${people}.`

export const dashboardTopicNobody = (topic: string, people: string): string =>
  `Not sent, because nobody it was for gets the topic ${topic}: ${people}.`

export const dashboardStepTopicSkipped = (topic: string, reason: string): string =>
  `Skipped, because they do not get the topic ${topic} (${reason}).`

export const dashboardStepTopicMissing = (step: string): string =>
  `It is named by the step ${step}.`
