export interface RuleFields {
    FROM: 'from'
    FROM_DOMAIN: 'from_domain'
    ENVELOPE_FROM: 'envelope_from'
    TO: 'to'
    CC: 'cc'
    BCC: 'bcc'
    RECIPIENT: 'recipient'
    REPLY_TO: 'reply_to'
    DELIVERED_TO: 'delivered_to'
    SUBJECT: 'subject'
    BODY: 'body'
    HEADER: 'header'
    LIST_ID: 'list_id'
    ATTACHMENT_NAME: 'attachment_name'
    ATTACHMENT_TYPE: 'attachment_type'
    HAS_ATTACHMENT: 'has_attachment'
    ATTACHMENT_SIZE: 'attachment_size'
    MESSAGE_SIZE: 'message_size'
    SPAM: 'spam'
    BOUNCED: 'bounced'
    HOUR: 'hour'
    WEEKDAY: 'weekday'
}

export const RULE_FIELDS: RuleFields = {
    FROM: 'from',
    FROM_DOMAIN: 'from_domain',
    ENVELOPE_FROM: 'envelope_from',
    TO: 'to',
    CC: 'cc',
    BCC: 'bcc',
    RECIPIENT: 'recipient',
    REPLY_TO: 'reply_to',
    DELIVERED_TO: 'delivered_to',
    SUBJECT: 'subject',
    BODY: 'body',
    HEADER: 'header',
    LIST_ID: 'list_id',
    ATTACHMENT_NAME: 'attachment_name',
    ATTACHMENT_TYPE: 'attachment_type',
    HAS_ATTACHMENT: 'has_attachment',
    ATTACHMENT_SIZE: 'attachment_size',
    MESSAGE_SIZE: 'message_size',
    SPAM: 'spam',
    BOUNCED: 'bounced',
    HOUR: 'hour',
    WEEKDAY: 'weekday'
}

export interface RuleOperators {
  MATCHES: 'matches'
  CONTAINS: 'contains'
  EQUALS: 'equals'
  STARTS_WITH: 'starts_with'
  ENDS_WITH: 'ends_with'
  GT: 'gt'
  LT: 'lt'
}

export const RULE_OPERATORS: RuleOperators = {
    MATCHES: 'matches',
    CONTAINS: 'contains',
    EQUALS: 'equals',
    STARTS_WITH: 'starts_with',
    ENDS_WITH: 'ends_with',
    GT: 'gt',
    LT: 'lt'
}

export interface RuleActions {
  LABEL: 'label'
  REMOVE_LABEL: 'remove_label'
  ARCHIVE: 'archive'
  MARK_READ: 'mark_read'
  STAR: 'star'
  SPAM: 'spam'
  TRASH: 'trash'
  FORWARD: 'forward'
  REPLY: 'reply'
  BLOCK_SENDER: 'block_sender'
  REJECT: 'reject'
}

export const RULE_ACTIONS: RuleActions = {
    LABEL: 'label',
    REMOVE_LABEL: 'remove_label',
    ARCHIVE: 'archive',
    MARK_READ: 'mark_read',
    STAR: 'star',
    SPAM: 'spam',
    TRASH: 'trash',
    FORWARD: 'forward',
    REPLY: 'reply',
    BLOCK_SENDER: 'block_sender',
    REJECT: 'reject'
}

export interface RuleMatchModes {
  ALL: 'all'
  ANY: 'any'
}

export const RULE_MATCH_MODES: RuleMatchModes = {
    ALL: 'all',
    ANY: 'any'
}

export interface RuleTestWarningCodes {
  FORWARD_UNVERIFIED: 'forward_unverified'
  FIELD_UNEVALUABLE: 'field_unevaluable'
  FIELD_APPROXIMATE: 'field_approximate'
  FORWARD_LOOP: 'forward_loop'
  BODY_ENCRYPTED: 'body_encrypted'
}

export const RULE_TEST_WARNING_CODES: RuleTestWarningCodes = {
    FORWARD_UNVERIFIED: 'forward_unverified',
    FIELD_UNEVALUABLE: 'field_unevaluable',
    FIELD_APPROXIMATE: 'field_approximate',
    FORWARD_LOOP: 'forward_loop',
    BODY_ENCRYPTED: 'body_encrypted'
}