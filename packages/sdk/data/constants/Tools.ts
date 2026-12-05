export interface BimiStatuses {
    PRESENT: 'present'
    PARTIAL: 'partial'
    ABSENT: 'absent'
    INVALID: 'invalid'
}

export const BIMI_STATUSES: BimiStatuses = {
    PRESENT: 'present',
    PARTIAL: 'partial',
    ABSENT: 'absent',
    INVALID: 'invalid'
}

export interface DeliverabilityCheckIds {
    MX: 'mx'
    SPF: 'spf'
    DKIM: 'dkim'
    DMARC: 'dmarc'
    BIMI: 'bimi'
}

export const DELIVERABILITY_CHECK_IDS: DeliverabilityCheckIds = {
    MX: 'mx',
    SPF: 'spf',
    DKIM: 'dkim',
    DMARC: 'dmarc',
    BIMI: 'bimi'
}

export interface DeliverabilityCheckStatuses {
    PASS: 'pass'
    WARN: 'warn'
    FAIL: 'fail'
    ABSENT: 'absent'
}

export const DELIVERABILITY_CHECK_STATUSES: DeliverabilityCheckStatuses = {
    PASS: 'pass',
    WARN: 'warn',
    FAIL: 'fail',
    ABSENT: 'absent'
}

export interface DeliverabilityGrades {
    A: 'A'
    B: 'B'
    C: 'C'
    D: 'D'
    F: 'F'
}

export const DELIVERABILITY_GRADES: DeliverabilityGrades = {
    A: 'A',
    B: 'B',
    C: 'C',
    D: 'D',
    F: 'F'
}

export interface PlanBlockers {
    DOMAINS: 'domains'
    PEOPLE: 'people'
    SENDS: 'sends'
    STORAGE: 'storage'
    RECEIVED: 'received'
}

export const PLAN_BLOCKERS: PlanBlockers = {
    DOMAINS: 'domains',
    PEOPLE: 'people',
    SENDS: 'sends',
    STORAGE: 'storage',
    RECEIVED: 'received'
}
export interface AddressCheckResults {
    VALID: 'valid'
    RISKY: 'risky'
    INVALID: 'invalid'
    UNKNOWN: 'unknown'
}

export const ADDRESS_CHECK_RESULTS: AddressCheckResults = {
    VALID: 'valid',
    RISKY: 'risky',
    INVALID: 'invalid',
    UNKNOWN: 'unknown'
}

export interface AddressCheckReasons {
    INVALID_SYNTAX: 'invalid_syntax'
    DOMAIN_NOT_FOUND: 'domain_not_found'
    NO_MAIL_SERVER: 'no_mail_server'
    NULL_MX: 'null_mx'
    NO_MX_RECORD: 'no_mx_record'
    DNS_UNREACHABLE: 'dns_unreachable'
    DISPOSABLE: 'disposable'
    ROLE_ADDRESS: 'role_address'
    TYPO_SUSPECTED: 'typo_suspected'
    SUPPRESSED: 'suppressed'
    BOUNCED_BEFORE: 'bounced_before'
    MAILBOX_NOT_FOUND: 'mailbox_not_found'
    MAILBOX_UNCERTAIN: 'mailbox_uncertain'
    RANDOM_INPUT: 'random_input'
}

export const ADDRESS_CHECK_REASONS: AddressCheckReasons = {
    INVALID_SYNTAX: 'invalid_syntax',
    DOMAIN_NOT_FOUND: 'domain_not_found',
    NO_MAIL_SERVER: 'no_mail_server',
    NULL_MX: 'null_mx',
    NO_MX_RECORD: 'no_mx_record',
    DNS_UNREACHABLE: 'dns_unreachable',
    DISPOSABLE: 'disposable',
    ROLE_ADDRESS: 'role_address',
    TYPO_SUSPECTED: 'typo_suspected',
    SUPPRESSED: 'suppressed',
    BOUNCED_BEFORE: 'bounced_before',
    MAILBOX_NOT_FOUND: 'mailbox_not_found',
    MAILBOX_UNCERTAIN: 'mailbox_uncertain',
    RANDOM_INPUT: 'random_input'
}

export interface AddressMxStatuses {
    FOUND: 'found'
    IMPLICIT: 'implicit'
    MISSING: 'missing'
    NULL_MX: 'null_mx'
    DOMAIN_NOT_FOUND: 'domain_not_found'
    UNKNOWN: 'unknown'
}

export const ADDRESS_MX_STATUSES: AddressMxStatuses = {
    FOUND: 'found',
    IMPLICIT: 'implicit',
    MISSING: 'missing',
    NULL_MX: 'null_mx',
    DOMAIN_NOT_FOUND: 'domain_not_found',
    UNKNOWN: 'unknown'
}

export interface AddressConfidences {
    HIGH: 'high'
    MEDIUM: 'medium'
    LOW: 'low'
}

export const ADDRESS_CONFIDENCES: AddressConfidences = {
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low'
}

export interface RecordCheckStatuses {
    PASS: 'pass'
    WARN: 'warn'
    FAIL: 'fail'
    MISSING: 'missing'
}

export const RECORD_CHECK_STATUSES: RecordCheckStatuses = {
    PASS: 'pass',
    WARN: 'warn',
    FAIL: 'fail',
    MISSING: 'missing'
}

export interface RecordCheckSeverities {
    ERROR: 'error'
    WARNING: 'warning'
    NOTICE: 'notice'
    PASS: 'pass'
}

export const RECORD_CHECK_SEVERITIES: RecordCheckSeverities = {
    ERROR: 'error',
    WARNING: 'warning',
    NOTICE: 'notice',
    PASS: 'pass'
}

export interface SpfQualifiers {
    PASS: '+'
    FAIL: '-'
    SOFT_FAIL: '~'
    NEUTRAL: '?'
}

export const SPF_QUALIFIERS: SpfQualifiers = {
    PASS: '+',
    FAIL: '-',
    SOFT_FAIL: '~',
    NEUTRAL: '?'
}

export interface SpfTermKinds {
    MECHANISM: 'mechanism'
    MODIFIER: 'modifier'
    UNKNOWN: 'unknown'
}

export const SPF_TERM_KINDS: SpfTermKinds = {
    MECHANISM: 'mechanism',
    MODIFIER: 'modifier',
    UNKNOWN: 'unknown'
}

export interface SpfReferenceKinds {
    INCLUDE: 'include'
    REDIRECT: 'redirect'
}

export const SPF_REFERENCE_KINDS: SpfReferenceKinds = {
    INCLUDE: 'include',
    REDIRECT: 'redirect'
}

export interface SpfNodeErrors {
    MISSING: 'missing'
    MULTIPLE: 'multiple'
    LOOP: 'loop'
    LOOKUP_FAILED: 'lookup-failed'
    SKIPPED: 'skipped'
}

export const SPF_NODE_ERRORS: SpfNodeErrors = {
    MISSING: 'missing',
    MULTIPLE: 'multiple',
    LOOP: 'loop',
    LOOKUP_FAILED: 'lookup-failed',
    SKIPPED: 'skipped'
}

export interface SpfFindingCodes {
    LOOKUP_FAILED: 'lookup-failed'
    DOMAIN_MISSING: 'domain-missing'
    NO_RECORD: 'no-record'
    NEAR_MISS: 'near-miss'
    ONE_RECORD: 'one-record'
    MULTIPLE_RECORDS: 'multiple-records'
    VALID_SYNTAX: 'valid-syntax'
    INVALID_TERM: 'invalid-term'
    UNKNOWN_MECHANISM: 'unknown-mechanism'
    INVALID_ADDRESS: 'invalid-address'
    INVALID_DOMAIN: 'invalid-domain'
    LOOKUPS_WITHIN_LIMIT: 'lookups-within-limit'
    NEAR_LOOKUP_LIMIT: 'near-lookup-limit'
    TOO_MANY_LOOKUPS: 'too-many-lookups'
    TOO_MANY_VOID_LOOKUPS: 'too-many-void-lookups'
    VOID_LOOKUP: 'void-lookup'
    INCLUDE_MISSING: 'include-missing'
    INCLUDE_MULTIPLE: 'include-multiple'
    INCLUDE_LOOP: 'include-loop'
    INCLUDE_LOOKUP_FAILED: 'include-lookup-failed'
    TOO_MANY_MX_HOSTS: 'too-many-mx-hosts'
    PASS_ALL: 'pass-all'
    NEUTRAL_ALL: 'neutral-all'
    SOFTFAIL_ALL: 'softfail-all'
    FAIL_ALL: 'fail-all'
    NO_ALL: 'no-all'
    TERMS_AFTER_ALL: 'terms-after-all'
    REDIRECT_IGNORED: 'redirect-ignored'
    DUPLICATE_MODIFIER: 'duplicate-modifier'
    PTR_USED: 'ptr-used'
    MACROS_USED: 'macros-used'
    UNKNOWN_MODIFIER: 'unknown-modifier'
    BROAD_RANGE: 'broad-range'
    LONG_RECORD: 'long-record'
    LONG_STRING: 'long-string'
    ANALYSIS_TRUNCATED: 'analysis-truncated'
}

export const SPF_FINDING_CODES: SpfFindingCodes = {
    LOOKUP_FAILED: 'lookup-failed',
    DOMAIN_MISSING: 'domain-missing',
    NO_RECORD: 'no-record',
    NEAR_MISS: 'near-miss',
    ONE_RECORD: 'one-record',
    MULTIPLE_RECORDS: 'multiple-records',
    VALID_SYNTAX: 'valid-syntax',
    INVALID_TERM: 'invalid-term',
    UNKNOWN_MECHANISM: 'unknown-mechanism',
    INVALID_ADDRESS: 'invalid-address',
    INVALID_DOMAIN: 'invalid-domain',
    LOOKUPS_WITHIN_LIMIT: 'lookups-within-limit',
    NEAR_LOOKUP_LIMIT: 'near-lookup-limit',
    TOO_MANY_LOOKUPS: 'too-many-lookups',
    TOO_MANY_VOID_LOOKUPS: 'too-many-void-lookups',
    VOID_LOOKUP: 'void-lookup',
    INCLUDE_MISSING: 'include-missing',
    INCLUDE_MULTIPLE: 'include-multiple',
    INCLUDE_LOOP: 'include-loop',
    INCLUDE_LOOKUP_FAILED: 'include-lookup-failed',
    TOO_MANY_MX_HOSTS: 'too-many-mx-hosts',
    PASS_ALL: 'pass-all',
    NEUTRAL_ALL: 'neutral-all',
    SOFTFAIL_ALL: 'softfail-all',
    FAIL_ALL: 'fail-all',
    NO_ALL: 'no-all',
    TERMS_AFTER_ALL: 'terms-after-all',
    REDIRECT_IGNORED: 'redirect-ignored',
    DUPLICATE_MODIFIER: 'duplicate-modifier',
    PTR_USED: 'ptr-used',
    MACROS_USED: 'macros-used',
    UNKNOWN_MODIFIER: 'unknown-modifier',
    BROAD_RANGE: 'broad-range',
    LONG_RECORD: 'long-record',
    LONG_STRING: 'long-string',
    ANALYSIS_TRUNCATED: 'analysis-truncated'
}

export interface DkimFindingCodes {
    LOOKUP_FAILED: 'lookup-failed'
    NOT_FOUND: 'not-found'
    NONE_FOUND: 'none-found'
    NOT_DKIM: 'not-dkim'
    ALIASED: 'aliased'
    MULTIPLE_RECORDS: 'multiple-records'
    VERSION_INVALID: 'version-invalid'
    VERSION_NOT_FIRST: 'version-not-first'
    DUPLICATE_TAG: 'duplicate-tag'
    MALFORMED_TAG: 'malformed-tag'
    MISSING_KEY: 'missing-key'
    INVALID_KEY: 'invalid-key'
    REVOKED: 'revoked'
    WEAK_KEY: 'weak-key'
    SHORT_KEY: 'short-key'
    STRONG_KEY: 'strong-key'
    LONG_KEY: 'long-key'
    ED25519_KEY: 'ed25519-key'
    UNKNOWN_KEY_TYPE: 'unknown-key-type'
    SHA1_ONLY: 'sha1-only'
    SHA1_ALLOWED: 'sha1-allowed'
    UNKNOWN_HASH: 'unknown-hash'
    TESTING_MODE: 'testing-mode'
    STRICT_MODE: 'strict-mode'
    SERVICE_MISMATCH: 'service-mismatch'
    OBSOLETE_GRANULARITY: 'obsolete-granularity'
    UNKNOWN_TAG: 'unknown-tag'
}

export const DKIM_FINDING_CODES: DkimFindingCodes = {
    LOOKUP_FAILED: 'lookup-failed',
    NOT_FOUND: 'not-found',
    NONE_FOUND: 'none-found',
    NOT_DKIM: 'not-dkim',
    ALIASED: 'aliased',
    MULTIPLE_RECORDS: 'multiple-records',
    VERSION_INVALID: 'version-invalid',
    VERSION_NOT_FIRST: 'version-not-first',
    DUPLICATE_TAG: 'duplicate-tag',
    MALFORMED_TAG: 'malformed-tag',
    MISSING_KEY: 'missing-key',
    INVALID_KEY: 'invalid-key',
    REVOKED: 'revoked',
    WEAK_KEY: 'weak-key',
    SHORT_KEY: 'short-key',
    STRONG_KEY: 'strong-key',
    LONG_KEY: 'long-key',
    ED25519_KEY: 'ed25519-key',
    UNKNOWN_KEY_TYPE: 'unknown-key-type',
    SHA1_ONLY: 'sha1-only',
    SHA1_ALLOWED: 'sha1-allowed',
    UNKNOWN_HASH: 'unknown-hash',
    TESTING_MODE: 'testing-mode',
    STRICT_MODE: 'strict-mode',
    SERVICE_MISMATCH: 'service-mismatch',
    OBSOLETE_GRANULARITY: 'obsolete-granularity',
    UNKNOWN_TAG: 'unknown-tag'
}

export interface MxFindingCodes {
    LOOKUP_FAILED: 'lookup-failed'
    DOMAIN_MISSING: 'domain-missing'
    NO_MAIL: 'no-mail'
    IMPLICIT_MX: 'implicit-mx'
    NULL_MX: 'null-mx'
    NULL_MX_MIXED: 'null-mx-mixed'
    ADDRESS_TARGET: 'address-target'
    ALIAS_TARGET: 'alias-target'
    HOST_UNRESOLVED: 'host-unresolved'
    RESERVED_ADDRESS: 'reserved-address'
    NO_REVERSE_DNS: 'no-reverse-dns'
    DUPLICATE_HOST: 'duplicate-host'
    SINGLE_HOST: 'single-host'
    BACKUP_HOSTS: 'backup-hosts'
    LOAD_BALANCED: 'load-balanced'
    ALL_RESOLVE: 'all-resolve'
    IPV6_READY: 'ipv6-ready'
    NO_IPV6: 'no-ipv6'
    PROVIDER: 'provider'
}

export const MX_FINDING_CODES: MxFindingCodes = {
    LOOKUP_FAILED: 'lookup-failed',
    DOMAIN_MISSING: 'domain-missing',
    NO_MAIL: 'no-mail',
    IMPLICIT_MX: 'implicit-mx',
    NULL_MX: 'null-mx',
    NULL_MX_MIXED: 'null-mx-mixed',
    ADDRESS_TARGET: 'address-target',
    ALIAS_TARGET: 'alias-target',
    HOST_UNRESOLVED: 'host-unresolved',
    RESERVED_ADDRESS: 'reserved-address',
    NO_REVERSE_DNS: 'no-reverse-dns',
    DUPLICATE_HOST: 'duplicate-host',
    SINGLE_HOST: 'single-host',
    BACKUP_HOSTS: 'backup-hosts',
    LOAD_BALANCED: 'load-balanced',
    ALL_RESOLVE: 'all-resolve',
    IPV6_READY: 'ipv6-ready',
    NO_IPV6: 'no-ipv6',
    PROVIDER: 'provider'
}

export interface MxAddressFamilies {
    IPV4: 'ipv4'
    IPV6: 'ipv6'
}

export const MX_ADDRESS_FAMILIES: MxAddressFamilies = {
    IPV4: 'ipv4',
    IPV6: 'ipv6'
}