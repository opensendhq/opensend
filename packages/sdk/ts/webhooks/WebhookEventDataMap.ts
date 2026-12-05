import type { AddressAccessEventData } from '@/ts/webhooks/AddressAccessEventData'
import type { AddressExpiredEventData } from '@/ts/webhooks/AddressExpiredEventData'
import type { ApprovalRequestedEventData } from '@/ts/webhooks/ApprovalRequestedEventData'
import type { AutomationEnteredEventData } from '@/ts/webhooks/AutomationEnteredEventData'
import type { AutomationExitedEventData } from '@/ts/webhooks/AutomationExitedEventData'
import type { AutomationPausedEventData } from '@/ts/webhooks/AutomationPausedEventData'
import type { AutomationResumedEventData } from '@/ts/webhooks/AutomationResumedEventData'
import type { AutomationWebhookEventData } from '@/ts/webhooks/AutomationWebhookEventData'
import type { BookingEventData } from '@/ts/webhooks/BookingEventData'
import type { BroadcastEventData } from '@/ts/webhooks/BroadcastEventData'
import type { ConnectorEventData } from '@/ts/webhooks/ConnectorEventData'
import type { ContactEventData } from '@/ts/webhooks/ContactEventData'
import type { ContactSubscriptionEventData } from '@/ts/webhooks/ContactSubscriptionEventData'
import type { DomainAccessEventData } from '@/ts/webhooks/DomainAccessEventData'
import type { DomainDeletedEventData } from '@/ts/webhooks/DomainDeletedEventData'
import type { DomainSendingChangedEventData } from '@/ts/webhooks/DomainSendingChangedEventData'
import type { DomainVerifiedEventData } from '@/ts/webhooks/DomainVerifiedEventData'
import type { EmailAcceptedEventData } from '@/ts/webhooks/EmailAcceptedEventData'
import type { EmailBouncedEventData } from '@/ts/webhooks/EmailBouncedEventData'
import type { EmailCancelledEventData } from '@/ts/webhooks/EmailCancelledEventData'
import type { EmailClickedData } from '@/ts/webhooks/EmailClickedData'
import type { EmailComplainedEventData } from '@/ts/webhooks/EmailComplainedEventData'
import type { EmailDeliveredEventData } from '@/ts/webhooks/EmailDeliveredEventData'
import type { EmailDeliveryDelayedEventData } from '@/ts/webhooks/EmailDeliveryDelayedEventData'
import type { EmailDownloadedData } from '@/ts/webhooks/EmailDownloadedData'
import type { EmailFailedEventData } from '@/ts/webhooks/EmailFailedEventData'
import type { EmailOpenedData } from '@/ts/webhooks/EmailOpenedData'
import type { EmailReceivedEventData } from '@/ts/webhooks/EmailReceivedEventData'
import type { EmailRoutedEventData } from '@/ts/webhooks/EmailRoutedEventData'
import type { EmailRepliedEventData } from '@/ts/webhooks/EmailRepliedEventData'
import type { EmailSentEventData } from '@/ts/webhooks/EmailSentEventData'
import type { EmailSuppressedEventData } from '@/ts/webhooks/EmailSuppressedEventData'
import type { FileEventData } from '@/ts/webhooks/FileEventData'
import type { FormConfirmedEventData } from '@/ts/webhooks/FormConfirmedEventData'
import type { FormSubmittedEventData } from '@/ts/webhooks/FormSubmittedEventData'
import type { MailboxBounceEventData } from '@/ts/webhooks/MailboxBounceEventData'
import type { SendingPausedEventData } from '@/ts/webhooks/SendingPausedEventData'
import type { SendingResumedEventData } from '@/ts/webhooks/SendingResumedEventData'
import type { SuppressionEventData } from '@/ts/webhooks/SuppressionEventData'
import type { TaskRunEventData } from '@/ts/webhooks/TaskRunEventData'

export type WebhookEventDataMap = {
    EMAIL_RECEIVED: EmailReceivedEventData
    EMAIL_REPLIED: EmailRepliedEventData
    EMAIL_SENT: EmailSentEventData
    EMAIL_FAILED: EmailFailedEventData
    EMAIL_CANCELLED: EmailCancelledEventData
    EMAIL_SCHEDULED: EmailAcceptedEventData
    EMAIL_QUEUED: EmailAcceptedEventData
    EMAIL_DELIVERED: EmailDeliveredEventData
    EMAIL_DELIVERY_DELAYED: EmailDeliveryDelayedEventData
    EMAIL_BOUNCED: EmailBouncedEventData | MailboxBounceEventData
    EMAIL_COMPLAINED: EmailComplainedEventData
    EMAIL_SUPPRESSED: EmailSuppressedEventData
    EMAIL_OPENED: EmailOpenedData
    EMAIL_CLICKED: EmailClickedData
    EMAIL_DOWNLOADED: EmailDownloadedData
    EMAIL_ROUTED: EmailRoutedEventData
    DOMAIN_VERIFIED: DomainVerifiedEventData
    DOMAIN_SENDING_CHANGED: DomainSendingChangedEventData
    DOMAIN_DELETED: DomainDeletedEventData
    DOMAIN_ACCESS_GRANTED: DomainAccessEventData
    DOMAIN_ACCESS_REVOKED: DomainAccessEventData
    SUPPRESSION_ADDED: SuppressionEventData
    SUPPRESSION_REMOVED: SuppressionEventData
    FILE_UPLOADED: FileEventData
    FILE_DELETED: FileEventData
    FORM_SUBMITTED: FormSubmittedEventData
    FORM_CONFIRMED: FormConfirmedEventData
    AUTOMATION_ENTERED: AutomationEnteredEventData
    AUTOMATION_EXITED: AutomationExitedEventData
    AUTOMATION_PAUSED: AutomationPausedEventData
    AUTOMATION_RESUMED: AutomationResumedEventData
    AUTOMATION_WEBHOOK: AutomationWebhookEventData
    CONTACT_CREATED: ContactEventData
    CONTACT_UPDATED: ContactEventData
    CONTACT_DELETED: ContactEventData
    CONTACT_UNSUBSCRIBED: ContactSubscriptionEventData
    CONTACT_RESUBSCRIBED: ContactSubscriptionEventData
    SENDING_PAUSED: SendingPausedEventData
    SENDING_RESUMED: SendingResumedEventData
    CONNECTOR_CONNECTED: ConnectorEventData
    CONNECTOR_DISCONNECTED: ConnectorEventData
    CONNECTOR_NEEDS_ATTENTION: ConnectorEventData
    TASK_RUN_COMPLETED: TaskRunEventData
    TASK_RUN_FAILED: TaskRunEventData
    TASK_RUN_CANCELLED: TaskRunEventData
    APPROVAL_REQUESTED: ApprovalRequestedEventData
    BOOKING_CREATED: BookingEventData
    BOOKING_CONFIRMED: BookingEventData
    BOOKING_RESCHEDULED: BookingEventData
    BOOKING_CANCELLED: BookingEventData
    BROADCAST_SENDING: BroadcastEventData
    BROADCAST_SENT: BroadcastEventData
    BROADCAST_FAILED: BroadcastEventData
    BROADCAST_CANCELLED: BroadcastEventData
    ADDRESS_EXPIRED: AddressExpiredEventData
    ADDRESS_ACCESS_GRANTED: AddressAccessEventData
    ADDRESS_ACCESS_REVOKED: AddressAccessEventData
}