export interface SuppressionReasons {
  BOUNCE: 'bounce'
  COMPLAINT: 'complaint'
  MANUAL: 'manual'
}

export const SUPPRESSION_REASONS: SuppressionReasons = {
    BOUNCE: 'bounce',
    COMPLAINT: 'complaint',
    MANUAL: 'manual'
}

export interface UnsubscribeSources {
    LINK: 'link'
    ONE_CLICK: 'one_click'
    MANUAL: 'manual'
    COMPLAINT: 'complaint'
    IMPORT: 'import'
}

export const UNSUBSCRIBE_SOURCES: UnsubscribeSources = {
    LINK: 'link',
    ONE_CLICK: 'one_click',
    MANUAL: 'manual',
    COMPLAINT: 'complaint',
    IMPORT: 'import'
}