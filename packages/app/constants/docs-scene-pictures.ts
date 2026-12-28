import { DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsScenePicture, DocsScenePictures, DocsSceneView } from '@/types/types/docs'
import { lazyPart } from '@repo/ui/lib/lazy-chunk'

const drawnLater = <Name extends string>(
  load: () => Promise<Record<Name, DocsSceneView>>,
  name: Name,
): DocsScenePicture => lazyPart(() => load().then((module) => ({ default: module[name] })))

const DOCS_PICTURE_API_KEY_ENROLL: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-api-key-enroll'),
  'DocsSceneApiKeyEnroll',
)

const DOCS_PICTURE_API_KEY_REVOKE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-api-key-revoke'),
  'DocsSceneApiKeyRevoke',
)

const DOCS_PICTURE_API_KEYS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-api-keys'),
  'DocsSceneApiKeys',
)

const DOCS_PICTURE_ASK: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-ask'),
  'DocsSceneAsk',
)

const DOCS_PICTURE_AUDIENCE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-audience'),
  'DocsSceneAudience',
)

const DOCS_PICTURE_AUDIENCES: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-audiences'),
  'DocsSceneAudiences',
)

const DOCS_PICTURE_AUTHORIZE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-authorize'),
  'DocsSceneAuthorize',
)

const DOCS_PICTURE_AUTOMATION: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-automation'),
  'DocsSceneAutomation',
)

const DOCS_PICTURE_AUTOMATION_STEP: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-automation-step'),
  'DocsSceneAutomationStep',
)

const DOCS_PICTURE_AUTOMATIONS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-automations'),
  'DocsSceneAutomations',
)

const DOCS_PICTURE_BROADCAST: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-broadcast'),
  'DocsSceneBroadcast',
)

const DOCS_PICTURE_BROADCASTS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-broadcasts'),
  'DocsSceneBroadcasts',
)

const DOCS_PICTURE_DOMAIN: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-domain'),
  'DocsSceneDomain',
)

const DOCS_PICTURE_DOMAIN_ADD: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-domain-add'),
  'DocsSceneDomainAdd',
)

const DOCS_PICTURE_DOMAINS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-domains'),
  'DocsSceneDomains',
)

const DOCS_PICTURE_EMAIL: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-email'),
  'DocsSceneEmail',
)

const DOCS_PICTURE_EMAILS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-emails'),
  'DocsSceneEmails',
)

const DOCS_PICTURE_EVENTS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-events'),
  'DocsSceneEvents',
)

const DOCS_PICTURE_IMPORT: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-import'),
  'DocsSceneImport',
)

const DOCS_PICTURE_INBOX: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-inbox'),
  'DocsSceneInbox',
)

const DOCS_PICTURE_INBOX_AGENT: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-inbox-agent'),
  'DocsSceneInboxAgent',
)

const DOCS_PICTURE_INBOXES: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-inboxes'),
  'DocsSceneInboxes',
)

const DOCS_PICTURE_LOGS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-logs'),
  'DocsSceneLogs',
)

const DOCS_PICTURE_PEOPLE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-people'),
  'DocsScenePeople',
)

const DOCS_PICTURE_RECEIVED: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-received'),
  'DocsSceneReceived',
)

const DOCS_PICTURE_RECEIVED_EMAIL: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-received-email'),
  'DocsSceneReceivedEmail',
)

const DOCS_PICTURE_SERVER: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-server'),
  'DocsSceneServer',
)

const DOCS_PICTURE_SETUP: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-setup'),
  'DocsSceneSetup',
)

const DOCS_PICTURE_SUPPRESSED: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-suppressed'),
  'DocsSceneSuppressed',
)

const DOCS_PICTURE_TEAM: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-team'),
  'DocsSceneTeam',
)

const DOCS_PICTURE_TEMPLATE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-template'),
  'DocsSceneTemplate',
)

const DOCS_PICTURE_TEMPLATES: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-templates'),
  'DocsSceneTemplates',
)

const DOCS_PICTURE_THREAD: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-thread'),
  'DocsSceneThread',
)

const DOCS_PICTURE_TWO_FACTOR: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-two-factor'),
  'DocsSceneTwoFactor',
)

const DOCS_PICTURE_UNSUBSCRIBE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-unsubscribe'),
  'DocsSceneUnsubscribe',
)

const DOCS_PICTURE_USAGE: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-usage'),
  'DocsSceneUsage',
)

const DOCS_PICTURE_WEBHOOKS: DocsScenePicture = drawnLater(
  () => import('@/components/docs/docs-scene-webhooks'),
  'DocsSceneWebhooks',
)

export const DOCS_SCENE_PICTURES: DocsScenePictures = {
  [DOCS_SCENES.DOMAINS]: DOCS_PICTURE_DOMAINS,
  [DOCS_SCENES.DOMAIN_ADD]: DOCS_PICTURE_DOMAIN_ADD,
  [DOCS_SCENES.DOMAIN_PENDING]: DOCS_PICTURE_DOMAIN,
  [DOCS_SCENES.DOMAIN_VERIFIED]: DOCS_PICTURE_DOMAIN,
  [DOCS_SCENES.API_KEYS]: DOCS_PICTURE_API_KEYS,
  [DOCS_SCENES.API_KEY_CREATE]: DOCS_PICTURE_API_KEYS,
  [DOCS_SCENES.API_KEY_SHOWN]: DOCS_PICTURE_API_KEYS,
  [DOCS_SCENES.API_KEY_TEST]: DOCS_PICTURE_API_KEYS,
  [DOCS_SCENES.API_KEY_TEST_SHOWN]: DOCS_PICTURE_API_KEYS,
  [DOCS_SCENES.EMAILS]: DOCS_PICTURE_EMAILS,
  [DOCS_SCENES.EMAIL_SEND]: DOCS_PICTURE_EMAILS,
  [DOCS_SCENES.EMAIL_SENT]: DOCS_PICTURE_EMAIL,
  [DOCS_SCENES.RECEIVED]: DOCS_PICTURE_RECEIVED,
  [DOCS_SCENES.RECEIVED_EMAIL]: DOCS_PICTURE_RECEIVED_EMAIL,
  [DOCS_SCENES.SUPPRESSED]: DOCS_PICTURE_SUPPRESSED,
  [DOCS_SCENES.SUPPRESSION_ADD]: DOCS_PICTURE_SUPPRESSED,
  [DOCS_SCENES.SUPPRESSED_ADDED]: DOCS_PICTURE_SUPPRESSED,
  [DOCS_SCENES.WEBHOOKS]: DOCS_PICTURE_WEBHOOKS,
  [DOCS_SCENES.WEBHOOK_ADD]: DOCS_PICTURE_WEBHOOKS,
  [DOCS_SCENES.WEBHOOK_SECRET]: DOCS_PICTURE_WEBHOOKS,
  [DOCS_SCENES.WEBHOOK_DELIVERIES]: DOCS_PICTURE_WEBHOOKS,
  [DOCS_SCENES.TEMPLATES]: DOCS_PICTURE_TEMPLATES,
  [DOCS_SCENES.TEMPLATE_STUDIO]: DOCS_PICTURE_TEMPLATE,
  [DOCS_SCENES.AUDIENCES]: DOCS_PICTURE_AUDIENCES,
  [DOCS_SCENES.AUDIENCE]: DOCS_PICTURE_AUDIENCE,
  [DOCS_SCENES.BROADCAST_NEW]: DOCS_PICTURE_BROADCASTS,
  [DOCS_SCENES.BROADCAST_STUDIO]: DOCS_PICTURE_BROADCAST,
  [DOCS_SCENES.AUTOMATIONS]: DOCS_PICTURE_AUTOMATIONS,
  [DOCS_SCENES.AUTOMATION_NEW]: DOCS_PICTURE_AUTOMATIONS,
  [DOCS_SCENES.AUTOMATION_STUDIO]: DOCS_PICTURE_AUTOMATION,
  [DOCS_SCENES.AUTOMATION_ACTIVE]: DOCS_PICTURE_AUTOMATION,
  [DOCS_SCENES.IMPORT_KEY]: DOCS_PICTURE_IMPORT,
  [DOCS_SCENES.IMPORT_PICK]: DOCS_PICTURE_IMPORT,
  [DOCS_SCENES.IMPORT_REPORT]: DOCS_PICTURE_IMPORT,
  [DOCS_SCENES.AUTHORIZE_CLI]: DOCS_PICTURE_AUTHORIZE,
  [DOCS_SCENES.AUTHORIZE_MCP]: DOCS_PICTURE_AUTHORIZE,
  [DOCS_SCENES.SETUP]: DOCS_PICTURE_SETUP,
  [DOCS_SCENES.SETUP_SENDING]: DOCS_PICTURE_SETUP,
  [DOCS_SCENES.LOGS]: DOCS_PICTURE_LOGS,
  [DOCS_SCENES.LOG]: DOCS_PICTURE_LOGS,
  [DOCS_SCENES.TEAM]: DOCS_PICTURE_TEAM,
  [DOCS_SCENES.TEAM_INVITE]: DOCS_PICTURE_TEAM,
  [DOCS_SCENES.TWO_FACTOR]: DOCS_PICTURE_TWO_FACTOR,
  [DOCS_SCENES.TWO_FACTOR_SETUP]: DOCS_PICTURE_TWO_FACTOR,
  [DOCS_SCENES.SECURITY]: DOCS_PICTURE_TWO_FACTOR,
  [DOCS_SCENES.EMAIL_SCHEDULED]: DOCS_PICTURE_EMAIL,
  [DOCS_SCENES.DOMAIN_TRACKING]: DOCS_PICTURE_DOMAIN,
  [DOCS_SCENES.TEMPLATE_VERSIONS]: DOCS_PICTURE_TEMPLATE,
  [DOCS_SCENES.PROPERTIES]: DOCS_PICTURE_PEOPLE,
  [DOCS_SCENES.PROPERTY_NEW]: DOCS_PICTURE_PEOPLE,
  [DOCS_SCENES.TOPICS]: DOCS_PICTURE_PEOPLE,
  [DOCS_SCENES.TOPIC_NEW]: DOCS_PICTURE_PEOPLE,
  [DOCS_SCENES.EVENTS]: DOCS_PICTURE_EVENTS,
  [DOCS_SCENES.EVENT_SEND]: DOCS_PICTURE_EVENTS,
  [DOCS_SCENES.AUTOMATION_RUNS]: DOCS_PICTURE_AUTOMATION,
  [DOCS_SCENES.AUTOMATION_RUN]: DOCS_PICTURE_AUTOMATION,
  [DOCS_SCENES.API_KEY_ENROLL]: DOCS_PICTURE_API_KEY_ENROLL,
  [DOCS_SCENES.USAGE]: DOCS_PICTURE_USAGE,
  [DOCS_SCENES.API_KEY_LIST]: DOCS_PICTURE_API_KEY_REVOKE,
  [DOCS_SCENES.API_KEY_REVOKE]: DOCS_PICTURE_API_KEY_REVOKE,
  [DOCS_SCENES.SERVER_SETTINGS]: DOCS_PICTURE_SERVER,
  [DOCS_SCENES.EMAILS_TEST]: DOCS_PICTURE_EMAILS,
  [DOCS_SCENES.EMAILS_TEST_ONLY]: DOCS_PICTURE_EMAILS,
  [DOCS_SCENES.EMAIL_TEST]: DOCS_PICTURE_EMAIL,
  [DOCS_SCENES.ASK]: DOCS_PICTURE_ASK,
  [DOCS_SCENES.ASK_ANSWER]: DOCS_PICTURE_ASK,
  [DOCS_SCENES.ASK_CHANGE]: DOCS_PICTURE_ASK,
  [DOCS_SCENES.ASK_FILE]: DOCS_PICTURE_ASK,
  [DOCS_SCENES.UNSUBSCRIBE_ASK]: DOCS_PICTURE_UNSUBSCRIBE,
  [DOCS_SCENES.UNSUBSCRIBE_DONE]: DOCS_PICTURE_UNSUBSCRIBE,
  [DOCS_SCENES.UNSUBSCRIBE_TOPICS]: DOCS_PICTURE_UNSUBSCRIBE,
  [DOCS_SCENES.EMAIL_SEND_TOPIC]: DOCS_PICTURE_EMAILS,
  [DOCS_SCENES.EMAIL_TOPIC]: DOCS_PICTURE_EMAIL,
  [DOCS_SCENES.AUTOMATION_EMAIL_STEP]: DOCS_PICTURE_AUTOMATION_STEP,
  [DOCS_SCENES.INBOXES]: DOCS_PICTURE_INBOXES,
  [DOCS_SCENES.INBOX_ADD]: DOCS_PICTURE_INBOXES,
  [DOCS_SCENES.INBOX]: DOCS_PICTURE_INBOX,
  [DOCS_SCENES.THREAD]: DOCS_PICTURE_THREAD,
  [DOCS_SCENES.INBOX_AGENT]: DOCS_PICTURE_INBOX_AGENT,
  [DOCS_SCENES.THREAD_DRAFT]: DOCS_PICTURE_THREAD,
}
