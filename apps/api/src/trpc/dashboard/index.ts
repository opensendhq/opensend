import { accountGet, accountUpdate } from '#api/lib/dashboard/account'
import { accountEdit, accountVerify } from '#api/lib/dashboard/account-email'
import {
  accountDecline,
  accountInspect,
  accountJoin,
} from '#api/lib/dashboard/account-invitations'
import { accountRemove } from '#api/lib/dashboard/account-remove'
import {
  apiKeysCreate,
  apiKeysEnroll,
  apiKeysList,
  apiKeysRemove,
} from '#api/lib/dashboard/api-keys'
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
  domainsClaim,
  domainsConnect,
  domainsConnections,
  domainsDisconnect,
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
import {
  membersInvite,
  membersList,
  membersRemove,
  membersUpdate,
} from '#api/lib/dashboard/members'
import { membersEdit, membersInspect } from '#api/lib/dashboard/member-notices'
import { askChat, askChats, askForget, askSave } from '#api/lib/dashboard/chats'
import { askSend, methodsList } from '#api/lib/dashboard/methods'
import {
  suppressionsCreate,
  suppressionsList,
  suppressionsRemove,
} from '#api/lib/dashboard/suppressions'
import { metricsGet } from '#api/lib/dashboard/metrics'
import { metricsInspect } from '#api/lib/dashboard/statistics'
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
import { serverGet, serverInspect, serverUpdate } from '#api/lib/dashboard/server'
import { workspaceGet, workspaceUpdate } from '#api/lib/dashboard/workspace'
import { workspaceClose } from '#api/lib/dashboard/workspace-close'
import { workspaceCreate } from '#api/lib/dashboard/workspace-create'
import { workspaceEdit, workspaceInspect } from '#api/lib/dashboard/workspace-security'
import {
  dashboardMutation,
  dashboardQuery,
  dashboardTrpcRouter,
} from '#api/trpc/dashboard/trpc'

export const dashboardRouter = dashboardTrpcRouter({
  emails: dashboardTrpcRouter({
    send: dashboardMutation(emailsSend),
    batch: dashboardMutation(emailsBatch),
    update: dashboardMutation(emailsUpdate),
    cancel: dashboardMutation(emailsCancel),
    get: dashboardQuery(emailsGet),
    list: dashboardQuery(emailsList),
  }),
  broadcasts: dashboardTrpcRouter({
    create: dashboardMutation(broadcastsCreate),
    update: dashboardMutation(broadcastsUpdate),
    edit: dashboardMutation(broadcastsEdit),
    send: dashboardMutation(broadcastsSend),
    test: dashboardMutation(broadcastsTest),
    duplicate: dashboardMutation(broadcastsDuplicate),
    get: dashboardQuery(broadcastsGet),
    list: dashboardQuery(broadcastsList),
    remove: dashboardMutation(broadcastsRemove),
  }),
  audiences: dashboardTrpcRouter({
    create: dashboardMutation(audiencesCreate),
    list: dashboardQuery(audiencesList),
    get: dashboardQuery(audiencesGet),
    update: dashboardMutation(audiencesUpdate),
    remove: dashboardMutation(audiencesRemove),
    join: dashboardMutation(audiencesJoin),
    leave: dashboardMutation(audiencesLeave),
  }),
  templates: dashboardTrpcRouter({
    create: dashboardMutation(templatesCreate),
    get: dashboardQuery(templatesGet),
    list: dashboardQuery(templatesList),
    update: dashboardMutation(templatesUpdate),
    edit: dashboardMutation(templatesEdit),
    publish: dashboardMutation(templatesPublish),
    test: dashboardMutation(templatesTest),
    render: dashboardMutation(templatesRender),
    duplicate: dashboardMutation(templatesDuplicate),
    versions: dashboardQuery(templatesVersions),
    version: dashboardQuery(templatesVersion),
    restore: dashboardMutation(templatesRestore),
    remove: dashboardMutation(templatesRemove),
    starters: dashboardQuery(templatesStarters),
    starter: dashboardQuery(templatesStarter),
  }),
  automations: dashboardTrpcRouter({
    create: dashboardMutation(automationsCreate),
    update: dashboardMutation(automationsUpdate),
    publish: dashboardMutation(automationsPublish),
    pause: dashboardMutation(automationsPause),
    resume: dashboardMutation(automationsResume),
    test: dashboardMutation(automationsTest),
    enroll: dashboardMutation(automationsEnroll),
    duplicate: dashboardMutation(automationsDuplicate),
    get: dashboardQuery(automationsGet),
    list: dashboardQuery(automationsList),
    remove: dashboardMutation(automationsRemove),
    versions: dashboardQuery(automationsVersions),
    version: dashboardQuery(automationsVersion),
    restore: dashboardMutation(automationsRestore),
    backfill: dashboardMutation(automationsBackfill),
  }),
  runs: dashboardTrpcRouter({
    list: dashboardQuery(runsList),
    get: dashboardQuery(runsGet),
    cancel: dashboardMutation(runsCancel),
    retry: dashboardMutation(runsRetry),
  }),
  events: dashboardTrpcRouter({
    send: dashboardMutation(eventsSend),
    create: dashboardMutation(eventsCreate),
    list: dashboardQuery(eventsList),
    get: dashboardQuery(eventsGet),
    update: dashboardMutation(eventsUpdate),
    remove: dashboardMutation(eventsRemove),
  }),
  metrics: dashboardTrpcRouter({
    get: dashboardQuery(metricsGet),
    inspect: dashboardQuery(metricsInspect),
  }),
  domains: dashboardTrpcRouter({
    create: dashboardMutation(domainsCreate),
    verify: dashboardMutation(domainsVerify),
    get: dashboardQuery(domainsGet),
    list: dashboardQuery(domainsList),
    update: dashboardMutation(domainsUpdate),
    remove: dashboardMutation(domainsRemove),
    connections: dashboardQuery(domainsConnections),
    connect: dashboardMutation(domainsConnect),
    claim: dashboardMutation(domainsClaim),
    disconnect: dashboardMutation(domainsDisconnect),
    dns: dashboardQuery(domainsDns),
    publish: dashboardMutation(domainsPublish),
  }),
  apiKeys: dashboardTrpcRouter({
    create: dashboardMutation(apiKeysCreate),
    enroll: dashboardMutation(apiKeysEnroll),
    list: dashboardQuery(apiKeysList),
    remove: dashboardMutation(apiKeysRemove),
  }),
  imports: dashboardTrpcRouter({
    inspect: dashboardMutation(importsInspect),
    create: dashboardMutation(importsCreate),
    get: dashboardQuery(importsGet),
    list: dashboardQuery(importsList),
    cancel: dashboardMutation(importsCancel),
  }),
  images: dashboardTrpcRouter({
    add: dashboardMutation(imagesAdd),
    upload: dashboardMutation(imagesUpload),
    list: dashboardQuery(imagesList),
    get: dashboardQuery(imagesGet),
    remove: dashboardMutation(imagesRemove),
  }),
  webhooks: dashboardTrpcRouter({
    create: dashboardMutation(webhooksCreate),
    list: dashboardQuery(webhooksList),
    update: dashboardMutation(webhooksUpdate),
    remove: dashboardMutation(webhooksRemove),
    test: dashboardMutation(webhooksTest),
    deliveries: dashboardQuery(webhooksDeliveries),
    redeliver: dashboardMutation(webhooksRedeliver),
  }),
  ask: dashboardTrpcRouter({
    send: dashboardMutation(askSend),
    chats: dashboardQuery(askChats),
    chat: dashboardQuery(askChat),
    save: dashboardMutation(askSave),
    forget: dashboardMutation(askForget),
  }),
  suppressions: dashboardTrpcRouter({
    create: dashboardMutation(suppressionsCreate),
    list: dashboardQuery(suppressionsList),
    remove: dashboardMutation(suppressionsRemove),
  }),
  billing: dashboardTrpcRouter({
    plans: dashboardQuery(billingPlans),
    checkout: dashboardMutation(billingCheckout),
    portal: dashboardMutation(billingPortal),
    invoices: dashboardQuery(billingInvoices),
    inspect: dashboardQuery(billingInspect),
    edit: dashboardMutation(billingEdit),
    update: dashboardMutation(billingUpdate),
  }),
  contacts: dashboardTrpcRouter({
    create: dashboardMutation(contactsCreate),
    list: dashboardQuery(contactsList),
    get: dashboardQuery(contactsGet),
    update: dashboardMutation(contactsUpdate),
    remove: dashboardMutation(contactsRemove),
  }),
  contactProperties: dashboardTrpcRouter({
    create: dashboardMutation(contactPropertiesCreate),
    list: dashboardQuery(contactPropertiesList),
    get: dashboardQuery(contactPropertiesGet),
    update: dashboardMutation(contactPropertiesUpdate),
    remove: dashboardMutation(contactPropertiesRemove),
  }),
  topics: dashboardTrpcRouter({
    create: dashboardMutation(topicsCreate),
    list: dashboardQuery(topicsList),
    get: dashboardQuery(topicsGet),
    update: dashboardMutation(topicsUpdate),
    remove: dashboardMutation(topicsRemove),
  }),
  inbound: dashboardTrpcRouter({
    list: dashboardQuery(inboundList),
    get: dashboardQuery(inboundGet),
    attachments: dashboardQuery(inboundAttachments),
    attachment: dashboardQuery(inboundAttachment),
    update: dashboardMutation(inboundUpdate),
    remove: dashboardMutation(inboundRemove),
  }),
  inboxes: dashboardTrpcRouter({
    create: dashboardMutation(inboxesCreate),
    list: dashboardQuery(inboxesList),
    get: dashboardQuery(inboxesGet),
    update: dashboardMutation(inboxesUpdate),
    remove: dashboardMutation(inboxesRemove),
  }),
  labels: dashboardTrpcRouter({
    create: dashboardMutation(labelsCreate),
    update: dashboardMutation(labelsUpdate),
    remove: dashboardMutation(labelsRemove),
  }),
  threads: dashboardTrpcRouter({
    list: dashboardQuery(threadsList),
    get: dashboardQuery(threadsGet),
    emails: dashboardQuery(threadsEmails),
    reply: dashboardMutation(threadsReply),
    forward: dashboardMutation(threadsForward),
    update: dashboardMutation(threadsUpdate),
    remove: dashboardMutation(threadsRemove),
  }),
  notes: dashboardTrpcRouter({
    create: dashboardMutation(notesCreate),
    remove: dashboardMutation(notesRemove),
  }),
  drafts: dashboardTrpcRouter({
    create: dashboardMutation(draftsCreate),
    list: dashboardQuery(draftsList),
    get: dashboardQuery(draftsGet),
    update: dashboardMutation(draftsUpdate),
    remove: dashboardMutation(draftsRemove),
    send: dashboardMutation(draftsSend),
    write: dashboardMutation(draftsWrite),
  }),
  logs: dashboardTrpcRouter({
    list: dashboardQuery(logsList),
    get: dashboardQuery(logsGet),
  }),
  workspace: dashboardTrpcRouter({
    get: dashboardQuery(workspaceGet),
    update: dashboardMutation(workspaceUpdate),
    create: dashboardMutation(workspaceCreate),
    close: dashboardMutation(workspaceClose),
    inspect: dashboardQuery(workspaceInspect),
    edit: dashboardMutation(workspaceEdit),
  }),
  members: dashboardTrpcRouter({
    invite: dashboardMutation(membersInvite),
    list: dashboardQuery(membersList),
    update: dashboardMutation(membersUpdate),
    remove: dashboardMutation(membersRemove),
    inspect: dashboardQuery(membersInspect),
    edit: dashboardMutation(membersEdit),
  }),
  server: dashboardTrpcRouter({
    get: dashboardQuery(serverGet),
    update: dashboardMutation(serverUpdate),
    inspect: dashboardQuery(serverInspect),
  }),
  methods: dashboardTrpcRouter({
    list: dashboardQuery(methodsList),
  }),
  account: dashboardTrpcRouter({
    get: dashboardQuery(accountGet),
    update: dashboardMutation(accountUpdate),
    edit: dashboardMutation(accountEdit),
    verify: dashboardMutation(accountVerify),
    remove: dashboardMutation(accountRemove),
    inspect: dashboardQuery(accountInspect),
    join: dashboardMutation(accountJoin),
    decline: dashboardMutation(accountDecline),
  }),
})
