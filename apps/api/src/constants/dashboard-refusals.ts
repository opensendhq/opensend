import {
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '#api/constants/dashboard-ask-files'
import { DASHBOARD_ERROR_CODES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import type { DashboardPlanRow, DashboardRefusalDetail } from '#api/types/interfaces/dashboard'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

export const DASHBOARD_REFUSAL_DETAILS: Record<DashboardRefusal, DashboardRefusalDetail> = {
  [DASHBOARD_REFUSALS.DOMAIN_INVALID]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Give a domain name such as mail.example.com, without a protocol or a path.',
    messageKey: 'errors.dashboard.domainInvalid',
  },
  [DASHBOARD_REFUSALS.DOMAIN_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This workspace already has that domain.',
    messageKey: 'errors.dashboard.domainTaken',
  },
  [DASHBOARD_REFUSALS.DOMAIN_NO_PROVIDER]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'No sending provider is connected yet, so this domain has no records to check.',
    messageKey: 'errors.dashboard.domainNoProvider',
  },
  [DASHBOARD_REFUSALS.EMAIL_NO_BODY]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Give the email a text body, an HTML body, or both.',
    messageKey: 'errors.dashboard.emailNoBody',
  },
  [DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The from address must be on a domain this workspace has added and verified.',
    messageKey: 'errors.dashboard.emailDomainMissing',
  },
  [DASHBOARD_REFUSALS.AUDIENCE_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'There is no audience with that id in this workspace.',
    messageKey: 'errors.dashboard.audienceMissing',
  },
  [DASHBOARD_REFUSALS.BROADCAST_SENT]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This broadcast has already been sent.',
    messageKey: 'errors.dashboard.broadcastSent',
  },
  [DASHBOARD_REFUSALS.BROADCAST_PAST]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The time to send at must be in the future.',
    messageKey: 'errors.dashboard.broadcastPast',
  },
  [DASHBOARD_REFUSALS.ALIAS_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This workspace already has a template with that alias.',
    messageKey: 'errors.dashboard.aliasTaken',
  },
  [DASHBOARD_REFUSALS.WEBHOOK_URL]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Give a public https address, such as https://example.com/hooks/mail.',
    messageKey: 'errors.dashboard.webhookUrl',
  },
  [DASHBOARD_REFUSALS.MEMBER_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'That person is already in this workspace.',
    messageKey: 'errors.dashboard.memberTaken',
  },
  [DASHBOARD_REFUSALS.OWNER_STAYS]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The owner of a workspace cannot be removed.',
    messageKey: 'errors.dashboard.ownerStays',
  },
  [DASHBOARD_REFUSALS.WORKSPACE_NAME]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Send the name of the workspace as confirm, exactly as it is written, to close it.',
    messageKey: 'errors.dashboard.workspaceName',
  },
  [DASHBOARD_REFUSALS.WORKSPACE_PAID]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'This workspace is on a paid plan. It can be closed once the plan is cancelled and the paid period has ended.',
    messageKey: 'errors.dashboard.workspacePaid',
  },
  [DASHBOARD_REFUSALS.WORKSPACE_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message:
      'You already have your free workspace, and one person has one. Another workspace is paid for before it exists: send planId, the plan to buy for it.',
    messageKey: 'errors.dashboard.workspaceLimit',
  },
  [DASHBOARD_REFUSALS.OWNER_ROLE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The owner keeps that role until ownership is handed over.',
    messageKey: 'errors.dashboard.ownerRole',
  },
  [DASHBOARD_REFUSALS.DOMAIN_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'This workspace has every domain its plan allows. Remove one, or move to a larger plan.',
    messageKey: 'errors.dashboard.domainLimit',
  },
  [DASHBOARD_REFUSALS.EMAIL_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message:
      'This is more email than the plan of this workspace has left this month. The count starts again on the first of the month, and a larger plan has more room now.',
    messageKey: 'errors.dashboard.emailLimit',
  },
  [DASHBOARD_REFUSALS.MEMBER_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'Every seat on this plan is taken. A larger plan has room for more people.',
    messageKey: 'errors.dashboard.memberLimit',
  },
  [DASHBOARD_REFUSALS.AUTOMATION_NOT_ACTIVE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Only an active automation can be paused.',
    messageKey: 'errors.dashboard.automationNotActive',
  },
  [DASHBOARD_REFUSALS.AUTOMATION_ACTIVE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This automation is already active.',
    messageKey: 'errors.dashboard.automationActive',
  },
  [DASHBOARD_REFUSALS.BODY_INVALID]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The body of the request is not valid JSON.',
    messageKey: 'errors.dashboard.bodyInvalid',
  },
  [DASHBOARD_REFUSALS.ORIGIN_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message: 'A signed-in browser may only change things from the dashboard itself.',
    messageKey: 'errors.dashboard.originRefused',
  },
  [DASHBOARD_REFUSALS.SIGN_IN_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Signing in is not set up on this server yet.',
    messageKey: 'errors.dashboard.signInOff',
  },
  [DASHBOARD_REFUSALS.SERVER_OWNER_ONLY]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message: 'Only the owner of this server, signed in, can change its settings.',
    messageKey: 'errors.dashboard.serverOwnerOnly',
  },
  [DASHBOARD_REFUSALS.NOT_SELF_HOSTED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'These settings exist only on a server a team hosts itself.',
    messageKey: 'errors.dashboard.notSelfHosted',
  },
  [DASHBOARD_REFUSALS.RANGE_INVALID]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'A custom range needs from and to as dates, such as 2026-11-01, with from on or before to.',
    messageKey: 'errors.dashboard.rangeInvalid',
  },
  [DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'This workspace is still being connected to the sending platform. Try again shortly.',
    messageKey: 'errors.dashboard.platformNotLinked',
  },
  [DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'The sending platform refused to connect this workspace, and it is asked again no sooner than a minute later. Its answer:',
    messageKey: 'errors.dashboard.platformLinkRefused',
  },
  [DASHBOARD_REFUSALS.PLATFORM_WORKSPACES_FULL]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'The sending platform has no room for another workspace on the account it is reached through, so this workspace cannot be connected yet. It is asked again no sooner than a minute later. On a server of one\'s own, leaving PLATFORM_TENANCY empty sends through the key\'s own workspace instead.',
    messageKey: 'errors.dashboard.platformWorkspacesFull',
  },
  [DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'The sending platform did not answer. Nothing was sent, so it is safe to try again.',
    messageKey: 'errors.dashboard.platformUnreachable',
  },
  [DASHBOARD_REFUSALS.SEND_UNSURE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'The sending service did not answer, so it is not certain whether this email was sent. Sending it again may send it twice.',
    messageKey: 'errors.dashboard.sendUnsure',
  },
  [DASHBOARD_REFUSALS.SEND_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The sending platform refused this message.',
    messageKey: 'errors.dashboard.sendRefused',
  },
  [DASHBOARD_REFUSALS.DOMAIN_NOT_VERIFIED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Verify the domain of the from address before sending from it.',
    messageKey: 'errors.dashboard.domainNotVerified',
  },
  [DASHBOARD_REFUSALS.DOMAIN_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The sending platform refused this domain.',
    messageKey: 'errors.dashboard.domainRefused',
  },
  [DASHBOARD_REFUSALS.CONTACT_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'That address is already a contact here. Add that contact to an audience instead.',
    messageKey: 'errors.dashboard.contactTaken',
  },
  [DASHBOARD_REFUSALS.CONTACT_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'This workspace has every contact its plan allows. Remove some, or move to a larger plan.',
    messageKey: 'errors.dashboard.contactLimit',
  },
  [DASHBOARD_REFUSALS.BROADCAST_EMPTY]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Nobody is subscribed to the audience of this broadcast, so there is no one to send it to.',
    messageKey: 'errors.dashboard.broadcastEmpty',
  },
  [DASHBOARD_REFUSALS.BROADCASTS_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This server sends no broadcasts.',
    messageKey: 'errors.dashboard.broadcastsOff',
  },
  [DASHBOARD_REFUSALS.UNSUBSCRIBE_INVALID]: {
    kind: DASHBOARD_ERROR_CODES.NOT_FOUND,
    message: 'This unsubscribe link is not valid any more.',
    messageKey: 'errors.dashboard.unsubscribeInvalid',
  },
  [DASHBOARD_REFUSALS.BILLING_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Payments are not connected yet, so plans cannot be changed here.',
    messageKey: 'errors.dashboard.billingOff',
  },
  [DASHBOARD_REFUSALS.PLAN_UNSOLD]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'That plan cannot be bought here.',
    messageKey: 'errors.dashboard.planUnsold',
  },
  [DASHBOARD_REFUSALS.BILLING_UNREACHABLE]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message:
      'The payment service did not answer. Nothing was changed or charged, so it is safe to try again.',
    messageKey: 'errors.dashboard.billingUnreachable',
  },
  [DASHBOARD_REFUSALS.PLAN_CURRENT]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The workspace is on that plan already, or moves to it, so there is nothing to change.',
    messageKey: 'errors.dashboard.planCurrent',
  },
  [DASHBOARD_REFUSALS.PLAN_OVERDUE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'A payment of this workspace is still open. Pay it on the billing page first, then change the plan.',
    messageKey: 'errors.dashboard.planOverdue',
  },
  [DASHBOARD_REFUSALS.PAYMENT_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The payment did not go through, so nothing changed. Check the card on the billing page and try again.',
    messageKey: 'errors.dashboard.paymentRefused',
  },
  [DASHBOARD_REFUSALS.AMOUNT_CHANGED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This costs more by now than the amount you were shown, so nothing was charged and nothing changed. Look at the new amount and confirm it.',
    messageKey: 'errors.dashboard.amountChanged',
  },
  [DASHBOARD_REFUSALS.NOT_SUBSCRIBED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This workspace pays for no plan yet. Choose one first.',
    messageKey: 'errors.dashboard.notSubscribed',
  },
  [DASHBOARD_REFUSALS.PLAN_UNSURE]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'The payment service did not answer, so it is not certain that the plan changed. Look at the billing page in a minute before you try again.',
    messageKey: 'errors.dashboard.planUnsure',
  },
  [DASHBOARD_REFUSALS.ASK_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Ask is not connected to a model yet, so nothing was looked up or changed.',
    messageKey: 'errors.dashboard.askOff',
  },
  [DASHBOARD_REFUSALS.ASK_UNREACHABLE]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'The assistant did not answer. Nothing was changed, so it is safe to ask again.',
    messageKey: 'errors.dashboard.askUnreachable',
  },
  [DASHBOARD_REFUSALS.ASK_BUSY]: {
    kind: DASHBOARD_ERROR_CODES.RATE_LIMITED,
    message: 'This workspace has asked a lot in the last hour. Try again in a little while.',
    messageKey: 'errors.dashboard.askBusy',
  },
  [DASHBOARD_REFUSALS.ASK_CHANGE_UNKNOWN]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'That is not a change the assistant can carry out.',
    messageKey: 'errors.dashboard.askChangeUnknown',
  },
  [DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'The assistant reads text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML and .eml), PDFs with text, Excel spreadsheets (.xlsx) and PNG, JPEG, WebP and GIF images, and nothing else.',
    messageKey: 'errors.dashboard.askFileUnreadable',
  },
  [DASHBOARD_REFUSALS.ASK_FILE_LARGE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: `A text file can be ${DASHBOARD_ASK_TEXT_FILE_MEGABYTES} MB at most, an image ${DASHBOARD_ASK_IMAGE_FILE_MEGABYTES} MB, and a PDF or a spreadsheet ${DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES} MB.`,
    messageKey: 'errors.dashboard.askFileLarge',
  },
  [DASHBOARD_REFUSALS.ASK_FILES_LARGE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: `The files of one question can be ${DASHBOARD_ASK_FILES_MEGABYTES} MB together at most.`,
    messageKey: 'errors.dashboard.askFilesLarge',
  },
  [DASHBOARD_REFUSALS.ASK_IMAGE_UNSEEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'The model the assistant uses does not take images, so the question was not sent.',
    messageKey: 'errors.dashboard.askImageUnseen',
  },
  [DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'An email needs a subject, its own or the one of its template.',
    messageKey: 'errors.dashboard.emailNoSubject',
  },
  [DASHBOARD_REFUSALS.EMAIL_NO_SENDER]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'An email needs a sender in `from`, its own or the one of its template.',
    messageKey: 'errors.dashboard.emailNoSender',
  },
  [DASHBOARD_REFUSALS.EMAIL_RECIPIENTS_MANY]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'An email goes to at most 50 addresses, counting to, cc and bcc together.',
    messageKey: 'errors.dashboard.emailRecipientsMany',
  },
  [DASHBOARD_REFUSALS.EMAIL_NOT_SCHEDULED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Only an email that is still scheduled can be cancelled or moved.',
    messageKey: 'errors.dashboard.emailNotScheduled',
  },
  [DASHBOARD_REFUSALS.EMAIL_SCHEDULE_PAST]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The time to send at has to be in the future.',
    messageKey: 'errors.dashboard.emailSchedulePast',
  },
  [DASHBOARD_REFUSALS.EMAIL_SCHEDULE_FAR]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'An email can be scheduled at most 30 days ahead.',
    messageKey: 'errors.dashboard.emailScheduleFar',
  },
  [DASHBOARD_REFUSALS.TEMPLATE_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'There is no published template with that id or alias.',
    messageKey: 'errors.dashboard.templateMissing',
  },
  [DASHBOARD_REFUSALS.TEMPLATE_VARIABLE_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The template needs a value for each of its variables. Missing:',
    messageKey: 'errors.dashboard.templateVariableMissing',
  },
  [DASHBOARD_REFUSALS.TEMPLATE_DESIGNED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'This template is built from blocks, so its html and its text are made from its design. Send design to change it, or design: null to turn it into an HTML template.',
    messageKey: 'errors.dashboard.templateDesigned',
  },
  [DASHBOARD_REFUSALS.TEMPLATE_WRITTEN]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'This template is written as HTML, so it has no blocks to change. Send templates.update with a design to turn it into a template built from blocks.',
    messageKey: 'errors.dashboard.templateWritten',
  },
  [DASHBOARD_REFUSALS.BROADCAST_DESIGNED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'This broadcast is built from blocks, so its html and its text are made from its design. Send design to change it, or design: null to turn it into a broadcast written as HTML.',
    messageKey: 'errors.dashboard.broadcastDesigned',
  },
  [DASHBOARD_REFUSALS.BROADCAST_WRITTEN]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'This broadcast is written as HTML, so it has no blocks to change. Send broadcasts.update with a design to turn it into a broadcast built from blocks.',
    messageKey: 'errors.dashboard.broadcastWritten',
  },
  [DASHBOARD_REFUSALS.ATTACHMENTS_TOO_LARGE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The attachments of one email can be 10 MB together at most.',
    messageKey: 'errors.dashboard.attachmentsTooLarge',
  },
  [DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'A request with this idempotency key is still being handled. Try again in a moment.',
    messageKey: 'errors.dashboard.idempotencyBusy',
  },
  [DASHBOARD_REFUSALS.IDEMPOTENCY_MISMATCH]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This idempotency key was already used with a different request.',
    messageKey: 'errors.dashboard.idempotencyMismatch',
  },
  [DASHBOARD_REFUSALS.EMAIL_CHANGE_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The sending platform would not change this email.',
    messageKey: 'errors.dashboard.emailChangeRefused',
  },
  [DASHBOARD_REFUSALS.SUPPRESSION_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The sending platform would not change the suppression list.',
    messageKey: 'errors.dashboard.suppressionRefused',
  },
  [DASHBOARD_REFUSALS.SUPPRESSION_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.NOT_FOUND,
    message: 'That address is not on the suppression list.',
    messageKey: 'errors.dashboard.suppressionMissing',
  },
  [DASHBOARD_REFUSALS.STATISTICS_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'The sending platform would not give its statistics.',
    messageKey: 'errors.dashboard.statisticsRefused',
  },
  [DASHBOARD_REFUSALS.KEY_DOMAIN]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message: 'This API key may only send from the domain it was made for.',
    messageKey: 'errors.dashboard.keyDomain',
  },
  [DASHBOARD_REFUSALS.KEY_DOMAIN_ACCESS]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Only a key with sending access can be limited to one domain.',
    messageKey: 'errors.dashboard.keyDomainAccess',
  },
  [DASHBOARD_REFUSALS.KEY_UNKNOWN]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Resend does not know this key. Copy it again from where your program keeps it.',
    messageKey: 'errors.dashboard.keyUnknown',
  },
  [DASHBOARD_REFUSALS.KEY_ENROLLED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This key is already enrolled.',
    messageKey: 'errors.dashboard.keyEnrolled',
  },
  [DASHBOARD_REFUSALS.KEY_WIDER]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'This key can only send email at Resend, so it cannot have full access here.',
    messageKey: 'errors.dashboard.keyWider',
  },
  [DASHBOARD_REFUSALS.KEY_TEST_ACCESS]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'A test key only sends, so it cannot have full access. Leave `access` as `sending`.',
    messageKey: 'errors.dashboard.keyTestAccess',
  },
  [DASHBOARD_REFUSALS.SANDBOX_MIXED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'A test address cannot share an email with a real address. Send them as two emails, or use a test key.',
    messageKey: 'errors.dashboard.sandboxMixed',
  },
  [DASHBOARD_REFUSALS.SANDBOX_ADDRESS]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'There is no test address with that name. The test addresses are:',
    messageKey: 'errors.dashboard.sandboxAddress',
  },
  [DASHBOARD_REFUSALS.SANDBOX_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message:
      'This workspace has sent every test email it may send this month. Test emails start again on the first of the month.',
    messageKey: 'errors.dashboard.sandboxLimit',
  },
  [DASHBOARD_REFUSALS.SOURCE_UNREACHABLE]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'Resend did not answer. Nothing was changed, so it is safe to try again.',
    messageKey: 'errors.dashboard.sourceUnreachable',
  },
  [DASHBOARD_REFUSALS.CHAT_PERSONAL]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message: 'Chats belong to a signed-in person. An API key has none.',
    messageKey: 'errors.dashboard.chatPersonal',
  },
  [DASHBOARD_REFUSALS.AUTOMATION_INCOMPLETE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The automation cannot be published yet.',
    messageKey: 'errors.dashboard.automationIncomplete',
  },
  [DASHBOARD_REFUSALS.AUTOMATION_UNPUBLISHED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Publish the automation before you start it.',
    messageKey: 'errors.dashboard.automationUnpublished',
  },
  [DASHBOARD_REFUSALS.AUTOMATION_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Nobody can enter an automation that is not active.',
    messageKey: 'errors.dashboard.automationOff',
  },
  [DASHBOARD_REFUSALS.BACKFILL_UNSUPPORTED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'Only an automation that starts when a contact is added, changes, subscribes, unsubscribes or joins an audience has people who already qualify.',
    messageKey: 'errors.dashboard.backfillUnsupported',
  },
  [DASHBOARD_REFUSALS.AUTOMATION_LARGE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The flow is too large. Keep long emails in templates.',
    messageKey: 'errors.dashboard.automationLarge',
  },
  [DASHBOARD_REFUSALS.RUN_ENDED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'That run has already ended.',
    messageKey: 'errors.dashboard.runEnded',
  },
  [DASHBOARD_REFUSALS.RUN_NOT_FAILED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Only a run that failed at one of its steps can be tried again.',
    messageKey: 'errors.dashboard.runNotFailed',
  },
  [DASHBOARD_REFUSALS.RUN_EXISTS]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This person is in the automation already, or may not enter it again.',
    messageKey: 'errors.dashboard.runExists',
  },
  [DASHBOARD_REFUSALS.EVENT_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This workspace already has an event with that name.',
    messageKey: 'errors.dashboard.eventTaken',
  },
  [DASHBOARD_REFUSALS.EVENT_DATA]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The data does not fit the schema of the event.',
    messageKey: 'errors.dashboard.eventData',
  },
  [DASHBOARD_REFUSALS.CONTACT_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'There is no contact with that id in this workspace.',
    messageKey: 'errors.dashboard.contactMissing',
  },
  [DASHBOARD_REFUSALS.PERSON_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'Give the address of the person, or the id of a contact.',
    messageKey: 'errors.dashboard.personMissing',
  },
  [DASHBOARD_REFUSALS.IMPORT_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'Imports are off: AUTH_SECRET is not set, so the key of the other account could not be kept sealed.',
    messageKey: 'errors.dashboard.importOff',
  },
  [DASHBOARD_REFUSALS.IMPORT_RUNNING]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'An import is already running in this workspace. Wait for it, or cancel it.',
    messageKey: 'errors.dashboard.importRunning',
  },
  [DASHBOARD_REFUSALS.IMPORT_ENDED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This import has already ended.',
    messageKey: 'errors.dashboard.importEnded',
  },
  [DASHBOARD_REFUSALS.IMPORT_KEY_RESTRICTED]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'This key can only send email at Resend, so it cannot read the account. Make a key with full access there and use that one.',
    messageKey: 'errors.dashboard.importKeyRestricted',
  },
  [DASHBOARD_REFUSALS.PROPERTY_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This workspace already has a contact property with that key.',
    messageKey: 'errors.dashboard.propertyTaken',
  },
  [DASHBOARD_REFUSALS.PROPERTY_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'A workspace takes 100 contact properties at most. Delete one first.',
    messageKey: 'errors.dashboard.propertyLimit',
  },
  [DASHBOARD_REFUSALS.TOPIC_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'There is no topic with that id.',
    messageKey: 'errors.dashboard.topicMissing',
  },
  [DASHBOARD_REFUSALS.TOPIC_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'A workspace takes 100 topics at most. Delete one first.',
    messageKey: 'errors.dashboard.topicLimit',
  },
  [DASHBOARD_REFUSALS.TOPIC_IN_USE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'A broadcast that has not been sent yet, an email that waits for its time, or an automation uses this topic. Take the topic off the broadcast or the automation, or delete it, and cancel the email or wait until it is sent.',
    messageKey: 'errors.dashboard.topicInUse',
  },
  [DASHBOARD_REFUSALS.TOPIC_OPTED_OUT]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'Nobody this email was for gets the topic it was sent on, so it was not sent. It is kept as failed.',
    messageKey: 'errors.dashboard.topicOptedOut',
  },
  [DASHBOARD_REFUSALS.IMAGES_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Storage for images is not connected yet, so the image was not kept.',
    messageKey: 'errors.dashboard.imagesOff',
  },
  [DASHBOARD_REFUSALS.IMAGE_URL]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'The url has to be the public https address of an image, such as https://example.com/logo.png.',
    messageKey: 'errors.dashboard.imageUrl',
  },
  [DASHBOARD_REFUSALS.IMAGE_LARGE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The content is larger than 5 MB, which is the most an image can be.',
    messageKey: 'errors.dashboard.imageLarge',
  },
  [DASHBOARD_REFUSALS.IMAGE_KIND]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'The content has to be a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font. Its kind is read from the file itself, not from its name.',
    messageKey: 'errors.dashboard.imageKind',
  },
  [DASHBOARD_REFUSALS.IMAGE_SVG]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'The content is an SVG image, which is not taken. Send a PNG, JPEG, GIF or WebP image.',
    messageKey: 'errors.dashboard.imageSvg',
  },
  [DASHBOARD_REFUSALS.STORAGE_FULL]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message:
      'The storage of this workspace is full, so the file was not kept. Delete images, received files, or threads and drafts that hold files, or move to a larger plan.',
    messageKey: 'errors.dashboard.storageFull',
  },
  [DASHBOARD_REFUSALS.SUPPORT_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'The contact form is not connected on this server yet, so the message was not sent.',
    messageKey: 'errors.dashboard.supportOff',
  },
  [DASHBOARD_REFUSALS.SUPPORT_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message:
      'The message did not pass the check that keeps programs out of the contact form, so it was not sent.',
    messageKey: 'errors.dashboard.supportRefused',
  },
  [DASHBOARD_REFUSALS.SUPPORT_BUSY]: {
    kind: DASHBOARD_ERROR_CODES.RATE_LIMITED,
    message: 'Too many messages came from here in the last hour. Try again in a little while.',
    messageKey: 'errors.dashboard.supportBusy',
  },
  [DASHBOARD_REFUSALS.SUPPORT_UNDELIVERED]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message:
      'The mail service did not take the message. Nothing was sent, so it is safe to try again.',
    messageKey: 'errors.dashboard.supportUndelivered',
  },
  [DASHBOARD_REFUSALS.ACCOUNT_CONFIRM]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Send the address you sign in with as confirm, exactly as it is written, to delete the account.',
    messageKey: 'errors.dashboard.accountConfirm',
  },
  [DASHBOARD_REFUSALS.ACCOUNT_SHARED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'You own a workspace other people work in. Remove them from it, or close it, before you delete the account.',
    messageKey: 'errors.dashboard.accountShared',
  },
  [DASHBOARD_REFUSALS.ACCOUNT_PAID]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'You own a workspace on a paid plan. The account can be deleted once that plan is cancelled and the paid period has ended.',
    messageKey: 'errors.dashboard.accountPaid',
  },
  [DASHBOARD_REFUSALS.ACCOUNT_SERVER]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The owner of this server cannot delete their account. Make someone else its owner first.',
    messageKey: 'errors.dashboard.accountServer',
  },
  [DASHBOARD_REFUSALS.ACCOUNT_MAIL_OFF]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'No mail service is connected, so a new address cannot be proved yet.',
    messageKey: 'errors.dashboard.accountMailOff',
  },
  [DASHBOARD_REFUSALS.TWO_FACTOR_CODE]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message:
      'Send twoFactorCode: a code from your authenticator app or a backup code. Two-factor authentication is on for this account.',
    messageKey: 'errors.dashboard.twoFactorCode',
  },
  [DASHBOARD_REFUSALS.EMAIL_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'Another account signs in with that address.',
    messageKey: 'errors.dashboard.emailTaken',
  },
  [DASHBOARD_REFUSALS.EMAIL_SAME]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'That is already the address this account signs in with.',
    messageKey: 'errors.dashboard.emailSame',
  },
  [DASHBOARD_REFUSALS.EMAIL_CODE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'The code is wrong, or it ran out. Ask for a new one.',
    messageKey: 'errors.dashboard.emailCode',
  },
  [DASHBOARD_REFUSALS.EMAIL_CODES]: {
    kind: DASHBOARD_ERROR_CODES.RATE_LIMITED,
    message: 'Too many codes were asked for or tried. Wait a while, then try again.',
    messageKey: 'errors.dashboard.emailCodes',
  },
  [DASHBOARD_REFUSALS.EMAIL_UNDELIVERED]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'The mail service did not take the code. The address did not change. Try again in a moment.',
    messageKey: 'errors.dashboard.emailUndelivered',
  },
  [DASHBOARD_REFUSALS.SIGN_IN_STALE]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message:
      'Sign in again first. Without two-factor authentication, the sign-in address changes only within 15 minutes of signing in.',
    messageKey: 'errors.dashboard.signInStale',
  },
  [DASHBOARD_REFUSALS.INVITATION_GONE]: {
    kind: DASHBOARD_ERROR_CODES.NOT_FOUND,
    message:
      'No invitation with that id waits for you. It was withdrawn, it ran out, or it was sent to another address.',
    messageKey: 'errors.dashboard.invitationGone',
  },
  [DASHBOARD_REFUSALS.INVITATION_FULL]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'Every seat of that workspace is taken. Ask whoever invited you to make room, then join.',
    messageKey: 'errors.dashboard.invitationFull',
  },
  [DASHBOARD_REFUSALS.ACCESS_TOO_SHORT]: {
    kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
    message:
      'This access lasts one hour, and what a member may do lasts longer. Invite people and change their roles in the dashboard, or with an API key made there.',
    messageKey: 'errors.dashboard.accessTooShort',
  },
  [DASHBOARD_REFUSALS.DNS_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'DNS connections are not available here, so nothing was changed. Publish the records at your DNS provider yourself.',
    messageKey: 'errors.dashboard.dnsOff',
  },
  [DASHBOARD_REFUSALS.DNS_NO_ZONE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'No DNS connection can write the zone of this domain, so nothing was written. Connect the DNS provider that holds it, or publish the records yourself.',
    messageKey: 'errors.dashboard.dnsNoZone',
  },
  [DASHBOARD_REFUSALS.DNS_ZONE_CHOICE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'More than one DNS connection can write the zone of this domain. Name the one to use in `connectionId`.',
    messageKey: 'errors.dashboard.dnsZoneChoice',
  },
  [DASHBOARD_REFUSALS.DNS_REFUSED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The DNS provider or the sending platform refused, so nothing was changed.',
    messageKey: 'errors.dashboard.dnsRefused',
  },
  [DASHBOARD_REFUSALS.DNS_CONNECT_UNAVAILABLE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'Connecting a DNS provider is not available on this server. Add the records at your DNS provider yourself.',
    messageKey: 'errors.dashboard.dnsConnectUnavailable',
  },
  [DASHBOARD_REFUSALS.INBOX_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This workspace already has an inbox for that address.',
    messageKey: 'errors.dashboard.inboxTaken',
  },
  [DASHBOARD_REFUSALS.INBOX_DOMAIN]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'An inbox needs an address on a verified domain of this workspace. Add the domain and verify it, or turn on forwarding for a domain that only sends.',
    messageKey: 'errors.dashboard.inboxDomain',
  },
  [DASHBOARD_REFUSALS.INBOX_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'A workspace takes 1,000 inboxes at most. Delete one first.',
    messageKey: 'errors.dashboard.inboxLimit',
  },
  [DASHBOARD_REFUSALS.FORWARDING_OFF]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'There is no address to forward to yet. Add a domain, such as `in.example.com`, set it up to receive mail here and try again.',
    messageKey: 'errors.dashboard.forwardingOff',
  },
  [DASHBOARD_REFUSALS.LABEL_TAKEN]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This inbox already has a label with that name.',
    messageKey: 'errors.dashboard.labelTaken',
  },
  [DASHBOARD_REFUSALS.LABEL_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
    message: 'An inbox takes 100 labels at most. Delete one first.',
    messageKey: 'errors.dashboard.labelLimit',
  },
  [DASHBOARD_REFUSALS.LABEL_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'This inbox has no such label. Make it first, or choose one it has.',
    messageKey: 'errors.dashboard.labelMissing',
  },
  [DASHBOARD_REFUSALS.ASSIGNEE_MISSING]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'That is not a member of this workspace, or they have not joined yet.',
    messageKey: 'errors.dashboard.assigneeMissing',
  },
  [DASHBOARD_REFUSALS.REPLY_NO_RECIPIENT]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'There is nobody to send this to: the email names no other address that takes an answer.',
    messageKey: 'errors.dashboard.replyNoRecipient',
  },
  [DASHBOARD_REFUSALS.FORWARD_FILE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'A file of this email is not kept any more, so nothing was sent. Forward the email without its files.',
    messageKey: 'errors.dashboard.forwardFile',
  },
  [DASHBOARD_REFUSALS.FORWARD_BODY]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'The text of this email is not kept, so there is nothing to forward.',
    messageKey: 'errors.dashboard.forwardBody',
  },
  [DASHBOARD_REFUSALS.DRAFT_SENT]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'This draft was sent or deleted in the meantime, or it is being sent right now.',
    messageKey: 'errors.dashboard.draftSent',
  },
  [DASHBOARD_REFUSALS.DRAFT_CHANGED]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message:
      'Somebody changed this draft since you read it, so nothing happened. Read it again first.',
    messageKey: 'errors.dashboard.draftChanged',
  },
  [DASHBOARD_REFUSALS.DRAFT_INCOMPLETE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message:
      'Before it is sent, a draft needs somebody to go to. A new email and a reply also need a text, and a new email a subject.',
    messageKey: 'errors.dashboard.draftIncomplete',
  },
  [DASHBOARD_REFUSALS.DRAFT_FILE]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'A file of this draft is not there any more. Take it off, or attach it again.',
    messageKey: 'errors.dashboard.draftFile',
  },
  [DASHBOARD_REFUSALS.FILE_UNREADABLE]: {
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: 'An attached file could not be read. Check its content or its address, or leave it out.',
    messageKey: 'errors.dashboard.fileUnreadable',
  },
  [DASHBOARD_REFUSALS.WRITING_OFF]: {
    kind: DASHBOARD_ERROR_CODES.CONFLICT,
    message: 'No model is connected yet, so the inbox agent and writing with AI are off.',
    messageKey: 'errors.dashboard.writingOff',
  },
  [DASHBOARD_REFUSALS.WRITING_LIMIT]: {
    kind: DASHBOARD_ERROR_CODES.RATE_LIMITED,
    message: 'This workspace had as much written as its plan allows in a day. Try again tomorrow.',
    messageKey: 'errors.dashboard.writingLimit',
  },
  [DASHBOARD_REFUSALS.WRITING_FAILED]: {
    kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
    message: 'The model did not answer, so nothing was written. It is safe to try again.',
    messageKey: 'errors.dashboard.writingFailed',
  },
}

export const DASHBOARD_ROLE_BY_PROGRAM: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
  message:
    'An API key gave you the admin role, so you cannot change the plan or its ceiling for extra emails yet. Ask the owner of the workspace to set your role to member and back to admin in the dashboard first.',
  messageKey: 'errors.dashboard.roleByProgram',
}

export const DASHBOARD_PLAN_LOCK: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This workspace has no plan, so nothing can be done in it. Its owner chooses a paid plan for it, or closes it.',
  messageKey: 'errors.dashboard.workspaceUnpaid',
}

export const DASHBOARD_SENDING_WAITS: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
  message:
    'This email cannot leave right now. Nothing was sent, so it is safe to try again later.',
  messageKey: 'errors.dashboard.sendingWaits',
}

export const DASHBOARD_PLATFORM_BUSY: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.UNAVAILABLE,
  message:
    'The sending platform takes no more requests right now. It is safe to try again in a few minutes.',
  messageKey: 'errors.dashboard.platformBusy',
}

export const DASHBOARD_DNS_WRITTEN: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.CONFLICT,
  message: 'This server needs no DNS connection, so nothing was changed.',
  messageKey: 'errors.dashboard.dnsWritten',
}

export const dashboardDnsWriter = (writer: string): string =>
  `${writer} writes the records of a domain by itself.`

export const DASHBOARD_FORWARDING_NEVER: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
  message: 'No mail can be forwarded to this server.',
  messageKey: 'errors.dashboard.forwardingNever',
}

export const DASHBOARD_INBOX_NEVER: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
  message: 'An inbox needs a domain that receives mail, and none can on this server.',
  messageKey: 'errors.dashboard.inboxNever',
}

export const DASHBOARD_HOLD_LOCK: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'A payment for this workspace did not go through, so its plan is on hold and nothing can be done in it. It opens again once the open invoice is paid.',
  messageKey: 'errors.dashboard.workspaceOnHold',
}

export const DASHBOARD_OWING_LOCK: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This workspace has no plan, so nothing can be done in it. Its owner can choose one once the open invoice for its extra emails is paid, or close the workspace.',
  messageKey: 'errors.dashboard.workspaceOwing',
}

export const dashboardPlanLockOf = ({
  held,
  owes,
}: Pick<DashboardPlanRow, 'held' | 'owes'>): DashboardRefusalDetail => {
  if (held) return DASHBOARD_HOLD_LOCK
  return owes ? DASHBOARD_OWING_LOCK : DASHBOARD_PLAN_LOCK
}

export const DASHBOARD_EMAILS_ON_HOLD: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This is more email than this workspace may send while an invoice is open. Sending goes on once it is paid.',
  messageKey: 'errors.dashboard.emailLimitOnHold',
}

export const DASHBOARD_EMAILS_AT_CEILING: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This is more email than this workspace lets itself send past its plan in a month. Its owner or an admin can raise that ceiling under Billing in the dashboard, and the count starts again on the first of the month.',
  messageKey: 'errors.dashboard.emailLimitAtCeiling',
}

export const DASHBOARD_EMAILS_ON_SERVER: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This is more email than this server lets the workspace send in a month. The count starts again on the first of the month, and the owner of the server can raise the limit before that.',
  messageKey: 'errors.dashboard.emailLimitOnServer',
}

export const DASHBOARD_LIMIT_ON_HOLD: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'The plan of this workspace is on hold because a payment did not go through, so the limits of the free plan hold. There is room again once the open invoice is paid.',
  messageKey: 'errors.dashboard.limitOnHold',
}

export const DASHBOARD_LIMIT_OWING: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This workspace is at a limit of its plan. A larger plan can be chosen once the open invoice for its extra emails is paid.',
  messageKey: 'errors.dashboard.limitOwing',
}

export const DASHBOARD_STORAGE_ON_LARGEST: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'The storage of this workspace is full, so the file was not kept. Delete images, received files, or threads and drafts that hold files first.',
  messageKey: 'errors.dashboard.storageFullLargest',
}

export const DASHBOARD_LIMIT_ON_SERVER: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.LIMIT_REACHED,
  message:
    'This workspace is at a limit that the owner of this server set. Remove something to make room, or ask them to raise it.',
  messageKey: 'errors.dashboard.limitOnServer',
}

export const DASHBOARD_PAYMENT_ON_ITS_WAY: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.CONFLICT,
  message:
    'The last payment of this workspace is still on its way, which can take a day or more. The plan can be changed once it went through.',
  messageKey: 'errors.dashboard.planPaymentOnItsWay',
}

export const DASHBOARD_PLAN_MOVING: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.CONFLICT,
  message:
    'Somebody is changing the plan of this workspace at this moment, so nothing was charged and nothing changed. Look at the new amount and confirm it.',
  messageKey: 'errors.dashboard.planMoving',
}

const DASHBOARD_LIMIT_VARIANTS: readonly DashboardRefusalDetail[] = [
  DASHBOARD_PLAN_LOCK,
  DASHBOARD_HOLD_LOCK,
  DASHBOARD_OWING_LOCK,
  DASHBOARD_LIMIT_OWING,
  DASHBOARD_LIMIT_ON_HOLD,
  DASHBOARD_LIMIT_ON_SERVER,
]

export const DASHBOARD_REFUSAL_VARIANTS: Partial<
  Record<DashboardRefusal, readonly DashboardRefusalDetail[]>
> = {
  [DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE]: [DASHBOARD_SENDING_WAITS, DASHBOARD_PLATFORM_BUSY],
  [DASHBOARD_REFUSALS.DNS_OFF]: [DASHBOARD_DNS_WRITTEN],
  [DASHBOARD_REFUSALS.FORWARDING_OFF]: [DASHBOARD_FORWARDING_NEVER],
  [DASHBOARD_REFUSALS.INBOX_DOMAIN]: [DASHBOARD_INBOX_NEVER],
  [DASHBOARD_REFUSALS.EMAIL_LIMIT]: [
    DASHBOARD_PLAN_LOCK,
    DASHBOARD_HOLD_LOCK,
    DASHBOARD_OWING_LOCK,
    DASHBOARD_LIMIT_OWING,
    DASHBOARD_EMAILS_ON_HOLD,
    DASHBOARD_EMAILS_AT_CEILING,
    DASHBOARD_EMAILS_ON_SERVER,
  ],
  [DASHBOARD_REFUSALS.DOMAIN_LIMIT]: DASHBOARD_LIMIT_VARIANTS,
  [DASHBOARD_REFUSALS.MEMBER_LIMIT]: DASHBOARD_LIMIT_VARIANTS,
  [DASHBOARD_REFUSALS.CONTACT_LIMIT]: DASHBOARD_LIMIT_VARIANTS,
  [DASHBOARD_REFUSALS.STORAGE_FULL]: [...DASHBOARD_LIMIT_VARIANTS, DASHBOARD_STORAGE_ON_LARGEST],
  [DASHBOARD_REFUSALS.PLAN_OVERDUE]: [DASHBOARD_PAYMENT_ON_ITS_WAY],
  [DASHBOARD_REFUSALS.AMOUNT_CHANGED]: [DASHBOARD_PLAN_MOVING],
}

export const dashboardRefusalTold = (
  refusal: DashboardRefusal,
  message: string,
): DashboardRefusalDetail =>
  DASHBOARD_REFUSAL_VARIANTS[refusal]?.find((variant) => message.startsWith(variant.message)) ??
  DASHBOARD_REFUSAL_DETAILS[refusal]

export const isDashboardRefusal = (
  refusal: DashboardRefusal,
  messageKey: string | null | undefined,
): boolean =>
  [DASHBOARD_REFUSAL_DETAILS[refusal], ...(DASHBOARD_REFUSAL_VARIANTS[refusal] ?? [])].some(
    (detail) => detail.messageKey === messageKey,
  )
