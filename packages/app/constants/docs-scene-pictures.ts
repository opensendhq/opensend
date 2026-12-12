import { DocsSceneApiKeyEnroll } from '@/components/docs/docs-scene-api-key-enroll'
import { DocsSceneApiKeyRevoke } from '@/components/docs/docs-scene-api-key-revoke'
import { DocsSceneApiKeys } from '@/components/docs/docs-scene-api-keys'
import { DocsSceneAsk } from '@/components/docs/docs-scene-ask'
import { DocsSceneAudience } from '@/components/docs/docs-scene-audience'
import { DocsSceneAudiences } from '@/components/docs/docs-scene-audiences'
import { DocsSceneAuthorize } from '@/components/docs/docs-scene-authorize'
import { DocsSceneAutomation } from '@/components/docs/docs-scene-automation'
import { DocsSceneAutomationStep } from '@/components/docs/docs-scene-automation-step'
import { DocsSceneAutomations } from '@/components/docs/docs-scene-automations'
import { DocsSceneBroadcast } from '@/components/docs/docs-scene-broadcast'
import { DocsSceneBroadcasts } from '@/components/docs/docs-scene-broadcasts'
import { DocsSceneDomain } from '@/components/docs/docs-scene-domain'
import { DocsSceneDomainAdd } from '@/components/docs/docs-scene-domain-add'
import { DocsSceneDomains } from '@/components/docs/docs-scene-domains'
import { DocsSceneEmail } from '@/components/docs/docs-scene-email'
import { DocsSceneEmails } from '@/components/docs/docs-scene-emails'
import { DocsSceneEvents } from '@/components/docs/docs-scene-events'
import { DocsSceneImport } from '@/components/docs/docs-scene-import'
import { DocsSceneLogs } from '@/components/docs/docs-scene-logs'
import { DocsScenePeople } from '@/components/docs/docs-scene-people'
import { DocsSceneReceived } from '@/components/docs/docs-scene-received'
import { DocsSceneReceivedEmail } from '@/components/docs/docs-scene-received-email'
import { DocsSceneServer } from '@/components/docs/docs-scene-server'
import { DocsSceneSetup } from '@/components/docs/docs-scene-setup'
import { DocsSceneSuppressed } from '@/components/docs/docs-scene-suppressed'
import { DocsSceneTeam } from '@/components/docs/docs-scene-team'
import { DocsSceneTemplate } from '@/components/docs/docs-scene-template'
import { DocsSceneTemplates } from '@/components/docs/docs-scene-templates'
import { DocsSceneTwoFactor } from '@/components/docs/docs-scene-two-factor'
import { DocsSceneUnsubscribe } from '@/components/docs/docs-scene-unsubscribe'
import { DocsSceneUsage } from '@/components/docs/docs-scene-usage'
import { DocsSceneWebhooks } from '@/components/docs/docs-scene-webhooks'
import { DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsScenePictures } from '@/types/types/docs'

export const DOCS_SCENE_PICTURES: DocsScenePictures = {
  [DOCS_SCENES.DOMAINS]: DocsSceneDomains,
  [DOCS_SCENES.DOMAIN_ADD]: DocsSceneDomainAdd,
  [DOCS_SCENES.DOMAIN_PENDING]: DocsSceneDomain,
  [DOCS_SCENES.DOMAIN_VERIFIED]: DocsSceneDomain,
  [DOCS_SCENES.API_KEYS]: DocsSceneApiKeys,
  [DOCS_SCENES.API_KEY_CREATE]: DocsSceneApiKeys,
  [DOCS_SCENES.API_KEY_SHOWN]: DocsSceneApiKeys,
  [DOCS_SCENES.API_KEY_TEST]: DocsSceneApiKeys,
  [DOCS_SCENES.API_KEY_TEST_SHOWN]: DocsSceneApiKeys,
  [DOCS_SCENES.EMAILS]: DocsSceneEmails,
  [DOCS_SCENES.EMAIL_SEND]: DocsSceneEmails,
  [DOCS_SCENES.EMAIL_SENT]: DocsSceneEmail,
  [DOCS_SCENES.RECEIVED]: DocsSceneReceived,
  [DOCS_SCENES.RECEIVED_EMAIL]: DocsSceneReceivedEmail,
  [DOCS_SCENES.SUPPRESSED]: DocsSceneSuppressed,
  [DOCS_SCENES.SUPPRESSION_ADD]: DocsSceneSuppressed,
  [DOCS_SCENES.SUPPRESSED_ADDED]: DocsSceneSuppressed,
  [DOCS_SCENES.WEBHOOKS]: DocsSceneWebhooks,
  [DOCS_SCENES.WEBHOOK_ADD]: DocsSceneWebhooks,
  [DOCS_SCENES.WEBHOOK_SECRET]: DocsSceneWebhooks,
  [DOCS_SCENES.WEBHOOK_DELIVERIES]: DocsSceneWebhooks,
  [DOCS_SCENES.TEMPLATES]: DocsSceneTemplates,
  [DOCS_SCENES.TEMPLATE_STUDIO]: DocsSceneTemplate,
  [DOCS_SCENES.AUDIENCES]: DocsSceneAudiences,
  [DOCS_SCENES.AUDIENCE]: DocsSceneAudience,
  [DOCS_SCENES.BROADCAST_NEW]: DocsSceneBroadcasts,
  [DOCS_SCENES.BROADCAST_STUDIO]: DocsSceneBroadcast,
  [DOCS_SCENES.AUTOMATIONS]: DocsSceneAutomations,
  [DOCS_SCENES.AUTOMATION_NEW]: DocsSceneAutomations,
  [DOCS_SCENES.AUTOMATION_STUDIO]: DocsSceneAutomation,
  [DOCS_SCENES.AUTOMATION_ACTIVE]: DocsSceneAutomation,
  [DOCS_SCENES.IMPORT_KEY]: DocsSceneImport,
  [DOCS_SCENES.IMPORT_PICK]: DocsSceneImport,
  [DOCS_SCENES.IMPORT_REPORT]: DocsSceneImport,
  [DOCS_SCENES.AUTHORIZE_CLI]: DocsSceneAuthorize,
  [DOCS_SCENES.AUTHORIZE_MCP]: DocsSceneAuthorize,
  [DOCS_SCENES.SETUP]: DocsSceneSetup,
  [DOCS_SCENES.SETUP_SENDING]: DocsSceneSetup,
  [DOCS_SCENES.LOGS]: DocsSceneLogs,
  [DOCS_SCENES.LOG]: DocsSceneLogs,
  [DOCS_SCENES.TEAM]: DocsSceneTeam,
  [DOCS_SCENES.TEAM_INVITE]: DocsSceneTeam,
  [DOCS_SCENES.TWO_FACTOR]: DocsSceneTwoFactor,
  [DOCS_SCENES.TWO_FACTOR_SETUP]: DocsSceneTwoFactor,
  [DOCS_SCENES.SECURITY]: DocsSceneTwoFactor,
  [DOCS_SCENES.EMAIL_SCHEDULED]: DocsSceneEmail,
  [DOCS_SCENES.DOMAIN_TRACKING]: DocsSceneDomain,
  [DOCS_SCENES.TEMPLATE_VERSIONS]: DocsSceneTemplate,
  [DOCS_SCENES.PROPERTIES]: DocsScenePeople,
  [DOCS_SCENES.PROPERTY_NEW]: DocsScenePeople,
  [DOCS_SCENES.TOPICS]: DocsScenePeople,
  [DOCS_SCENES.TOPIC_NEW]: DocsScenePeople,
  [DOCS_SCENES.EVENTS]: DocsSceneEvents,
  [DOCS_SCENES.EVENT_SEND]: DocsSceneEvents,
  [DOCS_SCENES.AUTOMATION_RUNS]: DocsSceneAutomation,
  [DOCS_SCENES.AUTOMATION_RUN]: DocsSceneAutomation,
  [DOCS_SCENES.API_KEY_ENROLL]: DocsSceneApiKeyEnroll,
  [DOCS_SCENES.USAGE]: DocsSceneUsage,
  [DOCS_SCENES.API_KEY_LIST]: DocsSceneApiKeyRevoke,
  [DOCS_SCENES.API_KEY_REVOKE]: DocsSceneApiKeyRevoke,
  [DOCS_SCENES.SERVER_SETTINGS]: DocsSceneServer,
  [DOCS_SCENES.EMAILS_TEST]: DocsSceneEmails,
  [DOCS_SCENES.EMAILS_TEST_ONLY]: DocsSceneEmails,
  [DOCS_SCENES.EMAIL_TEST]: DocsSceneEmail,
  [DOCS_SCENES.ASK]: DocsSceneAsk,
  [DOCS_SCENES.ASK_ANSWER]: DocsSceneAsk,
  [DOCS_SCENES.ASK_CHANGE]: DocsSceneAsk,
  [DOCS_SCENES.ASK_FILE]: DocsSceneAsk,
  [DOCS_SCENES.UNSUBSCRIBE_ASK]: DocsSceneUnsubscribe,
  [DOCS_SCENES.UNSUBSCRIBE_DONE]: DocsSceneUnsubscribe,
  [DOCS_SCENES.UNSUBSCRIBE_TOPICS]: DocsSceneUnsubscribe,
  [DOCS_SCENES.EMAIL_SEND_TOPIC]: DocsSceneEmails,
  [DOCS_SCENES.EMAIL_TOPIC]: DocsSceneEmail,
  [DOCS_SCENES.AUTOMATION_EMAIL_STEP]: DocsSceneAutomationStep,
}
