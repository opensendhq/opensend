# frozen_string_literal: true

module OpenSend
  SIGNATURE_HEADER = "opensend-signature"
  NAME = "OpenSend"
  AGENT = "opensend-ruby/1.3.0"
  DEFAULT_URL = "https://api.opensend.sh"
  KEY_ENV = "OPENSEND_API_KEY"
  URL_ENV = "OPENSEND_API_URL"
  REQUEST_ID_HEADER = "x-request-id"
  IDEMPOTENCY_HEADER = "idempotency-key"
  TIMEOUT_SECONDS = 30
  TOLERANCE_SECONDS = 300
  RETRIES_MAX = 10
  RETRY_BASE_SECONDS = 0.5
  RETRY_WAIT_MAX_SECONDS = 30
  RETRY_AFTER_HEADER = "retry-after"
  RETRY_STATUSES = [429, 500, 502, 503, 504].freeze
  RATE_LIMITED = 429
  SAFE_VERBS = ["GET"].freeze
  PAGE_LIMIT = 100
  MISSING_KEY_CODE = "missing_api_key"
  MISSING_PARAMETER_CODE = "missing_parameter"
  NETWORK_CODE = "network_error"
  TIMEOUT_CODE = "timeout"
  UNEXPECTED_CODE = "unexpected_response"
  INVALID_SIGNATURE_CODE = "invalid_signature"
  INVALID_OPTION_CODE = "invalid_option"
  BROWSER_CODE = "browser_refused"
  NETWORK_MESSAGE = "The API could not be reached."
  TIMEOUT_MESSAGE = "The API did not answer in time."
  UNEXPECTED_MESSAGE = "The API answered with something unexpected."
  INVALID_ADDRESS_MESSAGE = "Give the API an address that starts with https://, or http:// on this computer."
  INVALID_KEY_MESSAGE = "The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard."
  BROWSER_MESSAGE = "The SDK runs on a server. In a web page anyone could read your API key, so call your own server from the page and the SDK from there."
  NO_SECRET_MESSAGE = "No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint."
  SIGNATURE_MISSING_MESSAGE = "The webhook has no signature, or one that cannot be read."
  SIGNATURE_OLD_MESSAGE = "The webhook is too old, or the clocks are too far apart."
  SIGNATURE_WRONG_MESSAGE = "The signature does not match: the secret is wrong or the body was changed."
  SIGNATURE_BODY_MESSAGE = "The webhook body is not the JSON of an event."
  LISTS = {
    "emails.list" => ["limit", "offset", "after", "before"].freeze,
    "broadcasts.list" => ["limit", "offset", "after", "before"].freeze,
    "audiences.list" => ["limit", "offset", "after", "before"].freeze,
    "templates.list" => ["limit", "offset", "after", "before"].freeze,
    "templates.versions" => ["limit", "offset"].freeze,
    "templates.starters" => ["limit", "offset"].freeze,
    "automations.list" => ["limit", "offset", "after", "before"].freeze,
    "automations.versions" => ["limit", "offset"].freeze,
    "runs.list" => ["limit", "offset", "after", "before"].freeze,
    "events.list" => ["limit", "offset", "after", "before"].freeze,
    "domains.list" => ["limit", "offset", "after", "before"].freeze,
    "api_keys.list" => ["limit", "offset", "after", "before"].freeze,
    "webhooks.list" => ["limit", "offset", "after", "before"].freeze,
    "webhooks.deliveries" => ["limit", "offset", "after", "before"].freeze,
    "imports.list" => ["limit", "offset", "after", "before"].freeze,
    "images.list" => ["limit", "offset", "after", "before"].freeze,
    "contacts.list" => ["limit", "offset", "after", "before"].freeze,
    "contact_properties.list" => ["limit", "offset", "after", "before"].freeze,
    "topics.list" => ["limit", "offset", "after", "before"].freeze,
    "suppressions.list" => ["limit", "cursor"].freeze,
    "inbound.list" => ["limit", "offset", "after", "before"].freeze,
    "inboxes.list" => ["limit", "offset", "after", "before"].freeze,
    "threads.list" => ["limit", "offset", "after", "before"].freeze,
    "threads.emails" => ["limit", "offset", "after", "before"].freeze,
    "drafts.list" => ["limit", "offset", "after", "before"].freeze,
    "logs.list" => ["limit", "offset", "after", "before"].freeze,
    "members.list" => ["limit", "offset", "after", "before"].freeze,
  }.freeze

  private_constant(
    :NAME,
    :AGENT,
    :DEFAULT_URL,
    :KEY_ENV,
    :URL_ENV,
    :REQUEST_ID_HEADER,
    :IDEMPOTENCY_HEADER,
    :TIMEOUT_SECONDS,
    :TOLERANCE_SECONDS,
    :RETRIES_MAX,
    :RETRY_BASE_SECONDS,
    :RETRY_WAIT_MAX_SECONDS,
    :RETRY_AFTER_HEADER,
    :RETRY_STATUSES,
    :RATE_LIMITED,
    :SAFE_VERBS,
    :PAGE_LIMIT,
    :MISSING_KEY_CODE,
    :MISSING_PARAMETER_CODE,
    :NETWORK_CODE,
    :TIMEOUT_CODE,
    :UNEXPECTED_CODE,
    :INVALID_SIGNATURE_CODE,
    :INVALID_OPTION_CODE,
    :BROWSER_CODE,
    :NETWORK_MESSAGE,
    :TIMEOUT_MESSAGE,
    :UNEXPECTED_MESSAGE,
    :INVALID_ADDRESS_MESSAGE,
    :INVALID_KEY_MESSAGE,
    :BROWSER_MESSAGE,
    :NO_SECRET_MESSAGE,
    :SIGNATURE_MISSING_MESSAGE,
    :SIGNATURE_OLD_MESSAGE,
    :SIGNATURE_WRONG_MESSAGE,
    :SIGNATURE_BODY_MESSAGE,
    :LISTS,
  )
end
