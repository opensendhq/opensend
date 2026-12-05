import type { ATTACHMENT_DELIVERY_MODES } from '@/data/constants/Emails'

export type AttachmentDeliveryMode = (typeof ATTACHMENT_DELIVERY_MODES)[keyof typeof ATTACHMENT_DELIVERY_MODES]