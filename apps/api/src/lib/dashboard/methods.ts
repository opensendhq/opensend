import { accountGet, accountUpdate } from '#api/lib/dashboard/account'
import { accountEdit, accountVerify } from '#api/lib/dashboard/account-email'
import {
  accountDecline,
  accountInspect,
  accountJoin,
} from '#api/lib/dashboard/account-invitations'
import { accountRemove } from '#api/lib/dashboard/account-remove'
import {
  suppressionsCreate,
  suppressionsList,
  suppressionsRemove,
} from '#api/lib/dashboard/suppressions'
import { askMethod } from '#api/lib/dashboard/ask'
import { askChat, askChats, askForget, askSave } from '#api/lib/dashboard/chats'
import {
  apiKeysCreate,
  apiKeysEnroll,
  apiKeysList,
  apiKeysRemove,
} from '#api/lib/dashboard/api-keys'
import { catalogMethod } from '#api/lib/dashboard/catalog'
import {
  audiencesCreate,
  audiencesGet,
  audiencesList,
  audiencesRemove,
  audiencesUpdate,
} from '#api/lib/dashboard/audiences'
import {
  automationsCreate,
  automationsDuplicate,
  automationsEnroll,
  automationsGet,
  automationsList,
  automationsPause,
  automationsPublish,
  automationsRemove,
  automationsRestore,
  automationsBackfill,
  automationsResume,
  automationsTest,
  automationsUpdate,
  automationsVersion,
  automationsVersions,
} from '#api/lib/dashboard/automations'
import {
  eventsCreate,
  eventsGet,
  eventsList,
  eventsRemove,
  eventsSend,
  eventsUpdate,
} from '#api/lib/dashboard/events'
import { runsCancel, runsGet, runsList, runsRetry } from '#api/lib/dashboard/runs'
import {
  broadcastsCreate,
  broadcastsDuplicate,
  broadcastsEdit,
  broadcastsGet,
  broadcastsList,
  broadcastsRemove,
  broadcastsSend,
  broadcastsTest,
  broadcastsUpdate,
} from '#api/lib/dashboard/broadcasts'
import {
  domainsCreate,
  domainsGet,
  domainsList,
  domainsRemove,
  domainsUpdate,
  domainsVerify,
} from '#api/lib/dashboard/domains'
import {
  domainsConnect,
  domainsConnections,
  domainsDisconnect,
  domainsClaim,
  domainsDns,
  domainsPublish,
} from '#api/lib/dashboard/domain-dns'
import {
  emailsBatch,
  emailsCancel,
  emailsGet,
  emailsList,
  emailsSend,
  emailsUpdate,
} from '#api/lib/dashboard/emails'
import {
  billingCheckout,
  billingInvoices,
  billingPlans,
  billingPortal,
} from '#api/lib/dashboard/billing'
import { billingUpdate } from '#api/lib/dashboard/billing-ceiling'
import { billingEdit, billingInspect } from '#api/lib/dashboard/billing-switch'
import {
  contactPropertiesCreate,
  contactPropertiesGet,
  contactPropertiesList,
  contactPropertiesRemove,
  contactPropertiesUpdate,
} from '#api/lib/dashboard/properties'
import {
  topicsCreate,
  topicsGet,
  topicsList,
  topicsRemove,
  topicsUpdate,
} from '#api/lib/dashboard/topics'
import {
  audiencesJoin,
  audiencesLeave,
  contactsCreate,
  contactsGet,
  contactsList,
  contactsRemove,
  contactsUpdate,
} from '#api/lib/dashboard/contacts'
import {
  importsCancel,
  importsCreate,
  importsGet,
  importsInspect,
  importsList,
} from '#api/lib/dashboard/imports'
import {
  imagesAdd,
  imagesGet,
  imagesList,
  imagesRemove,
  imagesUpload,
} from '#api/lib/dashboard/images'
import {
  inboundAttachment,
  inboundAttachments,
  inboundGet,
  inboundList,
  inboundRemove,
  inboundUpdate,
} from '#api/lib/dashboard/inbound'
import {
  inboxesCreate,
  inboxesGet,
  inboxesList,
  inboxesRemove,
  inboxesUpdate,
} from '#api/lib/dashboard/inboxes'
import { labelsCreate, labelsRemove, labelsUpdate } from '#api/lib/dashboard/labels'
import { notesCreate, notesRemove } from '#api/lib/dashboard/notes'
import { draftsSend } from '#api/lib/dashboard/draft-send'
import { draftsWrite } from '#api/lib/dashboard/draft-write'
import {
  draftsCreate,
  draftsGet,
  draftsList,
  draftsRemove,
  draftsUpdate,
} from '#api/lib/dashboard/drafts'
import { threadsForward, threadsReply } from '#api/lib/dashboard/thread-send'
import {
  threadsEmails,
  threadsGet,
  threadsList,
  threadsRemove,
  threadsUpdate,
} from '#api/lib/dashboard/threads'
import { logsGet, logsList } from '#api/lib/dashboard/logs'
import { listedMethod } from '#api/lib/dashboard/method'
import { dashboardLocalTransport, dashboardMcpConnection } from '#api/lib/dashboard/mcp-client'
import {
  membersInvite,
  membersList,
  membersRemove,
  membersUpdate,
} from '#api/lib/dashboard/members'
import { membersEdit, membersInspect } from '#api/lib/dashboard/member-notices'
import { metricsGet } from '#api/lib/dashboard/metrics'
import { metricsInspect } from '#api/lib/dashboard/statistics'
import { serverGet, serverInspect, serverUpdate } from '#api/lib/dashboard/server'
import {
  templatesCreate,
  templatesDuplicate,
  templatesEdit,
  templatesGet,
  templatesList,
  templatesPublish,
  templatesRemove,
  templatesRender,
  templatesRestore,
  templatesTest,
  templatesUpdate,
  templatesVersion,
  templatesVersions,
} from '#api/lib/dashboard/templates'
import { templatesStarter, templatesStarters } from '#api/lib/dashboard/starters'
import {
  webhooksCreate,
  webhooksList,
  webhooksRemove,
  webhooksDeliveries,
  webhooksRedeliver,
  webhooksTest,
  webhooksUpdate,
} from '#api/lib/dashboard/webhooks'
import { workspaceGet, workspaceUpdate } from '#api/lib/dashboard/workspace'
import { workspaceClose } from '#api/lib/dashboard/workspace-close'
import { workspaceCreate } from '#api/lib/dashboard/workspace-create'
import { workspaceEdit, workspaceInspect } from '#api/lib/dashboard/workspace-security'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardAskConnect } from '#api/types/types/dashboard-ask'

const coreMethods: readonly DashboardMethod[] = [
  listedMethod(emailsSend),
  listedMethod(emailsBatch),
  listedMethod(emailsUpdate),
  listedMethod(emailsCancel),
  listedMethod(emailsGet),
  listedMethod(emailsList),
  listedMethod(broadcastsCreate),
  listedMethod(broadcastsUpdate),
  listedMethod(broadcastsEdit),
  listedMethod(broadcastsSend),
  listedMethod(broadcastsTest),
  listedMethod(broadcastsDuplicate),
  listedMethod(broadcastsGet),
  listedMethod(broadcastsList),
  listedMethod(broadcastsRemove),
  listedMethod(audiencesCreate),
  listedMethod(audiencesList),
  listedMethod(audiencesGet),
  listedMethod(audiencesUpdate),
  listedMethod(audiencesRemove),
  listedMethod(audiencesJoin),
  listedMethod(audiencesLeave),
  listedMethod(templatesCreate),
  listedMethod(templatesGet),
  listedMethod(templatesList),
  listedMethod(templatesUpdate),
  listedMethod(templatesEdit),
  listedMethod(templatesPublish),
  listedMethod(templatesTest),
  listedMethod(templatesRender),
  listedMethod(templatesDuplicate),
  listedMethod(templatesVersions),
  listedMethod(templatesVersion),
  listedMethod(templatesRestore),
  listedMethod(templatesRemove),
  listedMethod(templatesStarters),
  listedMethod(templatesStarter),
  listedMethod(automationsCreate),
  listedMethod(automationsUpdate),
  listedMethod(automationsPublish),
  listedMethod(automationsPause),
  listedMethod(automationsResume),
  listedMethod(automationsTest),
  listedMethod(automationsEnroll),
  listedMethod(automationsDuplicate),
  listedMethod(automationsGet),
  listedMethod(automationsList),
  listedMethod(automationsRemove),
  listedMethod(automationsVersions),
  listedMethod(automationsVersion),
  listedMethod(automationsRestore),
  listedMethod(automationsBackfill),
  listedMethod(runsList),
  listedMethod(runsGet),
  listedMethod(runsCancel),
  listedMethod(runsRetry),
  listedMethod(eventsSend),
  listedMethod(eventsCreate),
  listedMethod(eventsList),
  listedMethod(eventsGet),
  listedMethod(eventsUpdate),
  listedMethod(eventsRemove),
  listedMethod(metricsGet),
  listedMethod(metricsInspect),
  listedMethod(domainsCreate),
  listedMethod(domainsVerify),
  listedMethod(domainsConnections),
  listedMethod(domainsConnect),
  listedMethod(domainsDisconnect),
  listedMethod(domainsGet),
  listedMethod(domainsList),
  listedMethod(domainsUpdate),
  listedMethod(domainsRemove),
  listedMethod(domainsDns),
  listedMethod(domainsPublish),
  listedMethod(apiKeysCreate),
  listedMethod(apiKeysEnroll),
  listedMethod(apiKeysList),
  listedMethod(apiKeysRemove),
  listedMethod(webhooksCreate),
  listedMethod(webhooksList),
  listedMethod(webhooksUpdate),
  listedMethod(webhooksRemove),
  listedMethod(webhooksTest),
  listedMethod(webhooksDeliveries),
  listedMethod(webhooksRedeliver),
  listedMethod(importsInspect),
  listedMethod(importsCreate),
  listedMethod(importsGet),
  listedMethod(importsList),
  listedMethod(importsCancel),
  listedMethod(imagesAdd),
  listedMethod(imagesUpload),
  listedMethod(imagesList),
  listedMethod(imagesGet),
  listedMethod(imagesRemove),
  listedMethod(billingPlans),
  listedMethod(billingCheckout),
  listedMethod(billingPortal),
  listedMethod(billingInvoices),
  listedMethod(contactsCreate),
  listedMethod(contactsList),
  listedMethod(contactsGet),
  listedMethod(contactsUpdate),
  listedMethod(contactsRemove),
  listedMethod(contactPropertiesCreate),
  listedMethod(contactPropertiesList),
  listedMethod(contactPropertiesGet),
  listedMethod(contactPropertiesUpdate),
  listedMethod(contactPropertiesRemove),
  listedMethod(topicsCreate),
  listedMethod(topicsList),
  listedMethod(topicsGet),
  listedMethod(topicsUpdate),
  listedMethod(topicsRemove),
  listedMethod(suppressionsCreate),
  listedMethod(suppressionsList),
  listedMethod(suppressionsRemove),
  listedMethod(inboundList),
  listedMethod(inboundGet),
  listedMethod(inboundAttachments),
  listedMethod(inboundAttachment),
  listedMethod(inboundUpdate),
  listedMethod(inboundRemove),
  listedMethod(inboxesCreate),
  listedMethod(inboxesList),
  listedMethod(inboxesGet),
  listedMethod(inboxesUpdate),
  listedMethod(inboxesRemove),
  listedMethod(labelsCreate),
  listedMethod(labelsUpdate),
  listedMethod(labelsRemove),
  listedMethod(threadsList),
  listedMethod(threadsGet),
  listedMethod(threadsEmails),
  listedMethod(threadsReply),
  listedMethod(threadsForward),
  listedMethod(threadsUpdate),
  listedMethod(threadsRemove),
  listedMethod(notesCreate),
  listedMethod(notesRemove),
  listedMethod(draftsCreate),
  listedMethod(draftsList),
  listedMethod(draftsGet),
  listedMethod(draftsUpdate),
  listedMethod(draftsRemove),
  listedMethod(draftsSend),
  listedMethod(logsList),
  listedMethod(logsGet),
  listedMethod(workspaceGet),
  listedMethod(workspaceUpdate),
  listedMethod(membersInvite),
  listedMethod(membersList),
  listedMethod(membersUpdate),
  listedMethod(membersRemove),
  listedMethod(serverGet),
  listedMethod(serverInspect),
  listedMethod(accountGet),
]

export const methodsList = catalogMethod(
  () => everyMethod,
  () => toolMethods,
)

export const dashboardAskConnection: DashboardAskConnect = (context) =>
  dashboardMcpConnection(dashboardLocalTransport(toolMethods, context))

export const askSend = askMethod(dashboardAskConnection)

const toolMethods: readonly DashboardMethod[] = [...coreMethods, listedMethod(methodsList)]

const everyMethod: readonly DashboardMethod[] = [
  ...toolMethods,
  listedMethod(draftsWrite),
  listedMethod(workspaceCreate),
  listedMethod(workspaceClose),
  listedMethod(workspaceInspect),
  listedMethod(workspaceEdit),
  listedMethod(serverUpdate),
  listedMethod(domainsClaim),
  listedMethod(accountUpdate),
  listedMethod(accountEdit),
  listedMethod(accountVerify),
  listedMethod(accountRemove),
  listedMethod(accountInspect),
  listedMethod(accountJoin),
  listedMethod(accountDecline),
  listedMethod(membersInspect),
  listedMethod(membersEdit),
  listedMethod(billingInspect),
  listedMethod(billingEdit),
  listedMethod(billingUpdate),
  listedMethod(askSend),
  listedMethod(askChats),
  listedMethod(askChat),
  listedMethod(askSave),
  listedMethod(askForget),
]

export const dashboardMethods = (): readonly DashboardMethod[] => everyMethod

export const dashboardToolMethods = (): readonly DashboardMethod[] => toolMethods

export const dashboardSdkMethods = (): readonly DashboardMethod[] =>
  everyMethod.filter((method) => !method.person)
