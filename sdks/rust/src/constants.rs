pub(crate) const VERSION: &str = "1.3.0";
pub(crate) const SIGNATURE_HEADER: &str = "opensend-signature";
pub(crate) const NAME: &str = "OpenSend";
pub(crate) const AGENT: &str = "opensend-rust/1.3.0";
pub(crate) const DEFAULT_URL: &str = "https://api.opensend.sh";
pub(crate) const KEY_ENV: &str = "OPENSEND_API_KEY";
pub(crate) const URL_ENV: &str = "OPENSEND_API_URL";
pub(crate) const REQUEST_ID_HEADER: &str = "x-request-id";
pub(crate) const IDEMPOTENCY_HEADER: &str = "idempotency-key";
pub(crate) const TIMEOUT_SECONDS: u64 = 30;
pub(crate) const TOLERANCE_SECONDS: u64 = 300;
pub(crate) const RETRIES_MAX: u64 = 10;
pub(crate) const RETRY_BASE_MS: u64 = 500;
pub(crate) const RETRY_WAIT_MAX_MS: u64 = 30000;
pub(crate) const RETRY_AFTER_HEADER: &str = "retry-after";
pub(crate) const RETRY_STATUSES: [u16; 5] = [429, 500, 502, 503, 504];
pub(crate) const RATE_LIMITED: u16 = 429;
pub(crate) const SAFE_VERBS: [&str; 1] = ["GET"];
pub(crate) const PAGE_LIMIT: u64 = 100;
pub(crate) const MISSING_KEY_CODE: &str = "missing_api_key";
pub(crate) const MISSING_PARAMETER_CODE: &str = "missing_parameter";
pub(crate) const NETWORK_CODE: &str = "network_error";
pub(crate) const TIMEOUT_CODE: &str = "timeout";
pub(crate) const UNEXPECTED_CODE: &str = "unexpected_response";
pub(crate) const INVALID_SIGNATURE_CODE: &str = "invalid_signature";
pub(crate) const INVALID_OPTION_CODE: &str = "invalid_option";
pub(crate) const NETWORK_MESSAGE: &str = "The API could not be reached.";
pub(crate) const TIMEOUT_MESSAGE: &str = "The API did not answer in time.";
pub(crate) const UNEXPECTED_MESSAGE: &str = "The API answered with something unexpected.";
pub(crate) const INVALID_ADDRESS_MESSAGE: &str = "Give the API an address that starts with https://, or http:// on this computer.";
pub(crate) const INVALID_KEY_MESSAGE: &str = "The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard.";
pub(crate) const NO_SECRET_MESSAGE: &str = "No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint.";
pub(crate) const SIGNATURE_MISSING_MESSAGE: &str = "The webhook has no signature, or one that cannot be read.";
pub(crate) const SIGNATURE_OLD_MESSAGE: &str = "The webhook is too old, or the clocks are too far apart.";
pub(crate) const SIGNATURE_WRONG_MESSAGE: &str = "The signature does not match: the secret is wrong or the body was changed.";
pub(crate) const SIGNATURE_BODY_MESSAGE: &str = "The webhook body is not the JSON of an event.";
pub(crate) const LISTS: &[(&str, &[&str])] = &[
    ("emails.list", &["limit", "offset", "after", "before"]),
    ("broadcasts.list", &["limit", "offset", "after", "before"]),
    ("audiences.list", &["limit", "offset", "after", "before"]),
    ("templates.list", &["limit", "offset", "after", "before"]),
    ("templates.versions", &["limit", "offset"]),
    ("templates.starters", &["limit", "offset"]),
    ("automations.list", &["limit", "offset", "after", "before"]),
    ("automations.versions", &["limit", "offset"]),
    ("runs.list", &["limit", "offset", "after", "before"]),
    ("events.list", &["limit", "offset", "after", "before"]),
    ("domains.list", &["limit", "offset", "after", "before"]),
    ("apiKeys.list", &["limit", "offset", "after", "before"]),
    ("webhooks.list", &["limit", "offset", "after", "before"]),
    ("webhooks.deliveries", &["limit", "offset", "after", "before"]),
    ("imports.list", &["limit", "offset", "after", "before"]),
    ("images.list", &["limit", "offset", "after", "before"]),
    ("contacts.list", &["limit", "offset", "after", "before"]),
    ("contactProperties.list", &["limit", "offset", "after", "before"]),
    ("topics.list", &["limit", "offset", "after", "before"]),
    ("suppressions.list", &["limit", "cursor"]),
    ("inbound.list", &["limit", "offset", "after", "before"]),
    ("inboxes.list", &["limit", "offset", "after", "before"]),
    ("threads.list", &["limit", "offset", "after", "before"]),
    ("threads.emails", &["limit", "offset", "after", "before"]),
    ("drafts.list", &["limit", "offset", "after", "before"]),
    ("logs.list", &["limit", "offset", "after", "before"]),
    ("members.list", &["limit", "offset", "after", "before"]),
];
