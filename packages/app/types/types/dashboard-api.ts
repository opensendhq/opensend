import type { DashboardInputs, DashboardOutputs } from '@repo/api/types/types/dashboard-trpc'

export type DashboardApiWorkspace = DashboardOutputs['workspace']['get']

export type DashboardApiAccount = DashboardOutputs['account']['get']

export type DashboardApiInvitation =
  DashboardOutputs['account']['inspect']['invitations'][number]

export type DashboardApiLimit = DashboardApiWorkspace['limits'][number]

export type DashboardApiService = DashboardApiWorkspace['services'][number]

export type DashboardApiDomain = DashboardOutputs['domains']['get']

export type DashboardApiDomainRecord = DashboardApiDomain['records'][number]

export type DashboardApiDomainEvent = DashboardApiDomain['events'][number]

export type DashboardApiEmail = DashboardOutputs['emails']['get']

export type DashboardApiEmailSummary = DashboardOutputs['emails']['list']['data'][number]

export type DashboardApiBroadcast = DashboardOutputs['broadcasts']['get']

export type DashboardApiAudience = DashboardOutputs['audiences']['list']['data'][number]

export type DashboardApiContact = DashboardOutputs['contacts']['list']['data'][number]

export type DashboardApiTopic = DashboardOutputs['topics']['list']['data'][number]

export type DashboardApiProperty = DashboardOutputs['contactProperties']['list']['data'][number]

export type DashboardApiTemplate = DashboardOutputs['templates']['get']

export type DashboardApiAutomation = DashboardOutputs['automations']['get']

export type DashboardApiAutomationSummary = DashboardOutputs['automations']['list']['data'][number]

export type DashboardApiAutomationStep = DashboardApiAutomation['steps'][number]

export type DashboardApiAutomationTrigger = DashboardApiAutomation['trigger']

export type DashboardApiAutomationSettings = DashboardApiAutomation['settings']

export type DashboardApiAutomationProblem = DashboardApiAutomation['problems'][number]

export type DashboardApiStepStats = DashboardApiAutomation['stepStats'][number]

export type DashboardApiCondition = NonNullable<DashboardApiAutomationStep['conditions']>[number]

export type DashboardApiAutomationBranch = NonNullable<
  DashboardApiAutomationStep['branches']
>[number]

export type DashboardApiAutomationShare = NonNullable<DashboardApiAutomationStep['shares']>[number]

export type DashboardApiRun = DashboardOutputs['runs']['get']

export type DashboardApiRunSummary = DashboardOutputs['runs']['list']['data'][number]

export type DashboardApiRunStep = DashboardApiRun['steps'][number]

export type DashboardApiEvent = DashboardOutputs['events']['list']['data'][number]

export type DashboardApiEventDetail = DashboardOutputs['events']['get']

export type DashboardApiEventReceipt = DashboardApiEventDetail['recent'][number]

export type DashboardApiKey = DashboardOutputs['apiKeys']['list']['data'][number]

export type DashboardApiWebhook = DashboardOutputs['webhooks']['list']['data'][number]

export type DashboardApiLog = DashboardOutputs['logs']['get']

export type DashboardApiInvoice = DashboardOutputs['billing']['invoices']['data'][number]

export type DashboardApiPlan = DashboardOutputs['billing']['plans']['data'][number]

export type DashboardApiPlanChange = DashboardOutputs['billing']['inspect']

export type DashboardApiDelivery = DashboardOutputs['webhooks']['deliveries']['data'][number]

export type DashboardApiTemplateDetail = DashboardOutputs['templates']['get']

export type DashboardApiSuppression = DashboardOutputs['suppressions']['list']['data'][number]

export type DashboardApiAskMessage = DashboardInputs['ask']['send']['messages'][number]

export type DashboardApiAskRequest = DashboardInputs['ask']['send']

export type DashboardApiAskReply = DashboardOutputs['ask']['send']

export type DashboardApiChatEntry = DashboardInputs['ask']['save']['entries'][number]

export type DashboardApiChatSummary = DashboardOutputs['ask']['chats']['data'][number]

export type DashboardApiInboundSummary = DashboardOutputs['inbound']['list']['data'][number]

export type DashboardApiInboundFile = DashboardOutputs['inbound']['get']['files'][number]

export type DashboardApiInbound = DashboardOutputs['inbound']['get']

export type DashboardApiInboxSummary = DashboardOutputs['inboxes']['list']['data'][number]

export type DashboardApiInbox = DashboardOutputs['inboxes']['get']

export type DashboardApiInboxLabel = DashboardApiInbox['labels'][number]

export type DashboardApiThreadSummary = DashboardOutputs['threads']['list']['data'][number]

export type DashboardApiThread = DashboardOutputs['threads']['get']

export type DashboardApiThreadChange = DashboardInputs['threads']['update']

export type DashboardApiThreadLabel = DashboardApiThreadSummary['labels'][number]

export type DashboardApiThreadEmail = DashboardOutputs['threads']['emails']['data'][number]

export type DashboardApiThreadFile = DashboardApiThreadEmail['attachments'][number]

export type DashboardApiThreadNote = DashboardApiThread['notes'][number]

export type DashboardApiDraft = DashboardOutputs['drafts']['get']

export type DashboardApiDraftSummary = DashboardOutputs['drafts']['list']['data'][number]

export type DashboardApiDraftChange = DashboardInputs['drafts']['update']

export type DashboardApiDraftSending = DashboardInputs['drafts']['send']

export type DashboardApiLetterSent = DashboardOutputs['drafts']['send']

export type DashboardApiDraftStart = DashboardInputs['drafts']['create']

export type DashboardApiMember = DashboardOutputs['members']['list']['data'][number]

export type DashboardApiServer = DashboardOutputs['server']['get']

export type DashboardApiServerLimits = NonNullable<DashboardInputs['server']['update']['limits']>

export type DashboardApiServerSending = DashboardOutputs['server']['inspect']

export type DashboardApiMetrics = DashboardOutputs['metrics']['get']

export type DashboardApiStatistics = DashboardOutputs['metrics']['inspect']

export type DashboardApiMethod = DashboardOutputs['methods']['list']['data'][number]

export type DashboardApiImport = DashboardOutputs['imports']['get']

export type DashboardApiImportCount = DashboardApiImport['report'][number]

export type DashboardApiInventory = DashboardOutputs['imports']['inspect']

export type DashboardApiImage = DashboardOutputs['images']['get']

export type DashboardApiImageQuery = DashboardInputs['images']['list']
