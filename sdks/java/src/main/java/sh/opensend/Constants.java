package sh.opensend;

import java.util.List;
import java.util.Map;
import java.util.Set;

final class Constants {
    static final String VERSION = "1.3.0";
    static final String SIGNATURE_HEADER = "opensend-signature";
    static final String NAME = "OpenSend";
    static final String AGENT = "opensend-java/1.3.0";
    static final String DEFAULT_URL = "https://api.opensend.sh";
    static final String KEY_ENV = "OPENSEND_API_KEY";
    static final String URL_ENV = "OPENSEND_API_URL";
    static final String REQUEST_ID_HEADER = "x-request-id";
    static final String IDEMPOTENCY_HEADER = "idempotency-key";
    static final long TIMEOUT_SECONDS = 30;
    static final long TOLERANCE_SECONDS = 300;
    static final long RETRIES_MAX = 10;
    static final long RETRY_BASE_MS = 500;
    static final long RETRY_WAIT_MAX_MS = 30000;
    static final String RETRY_AFTER_HEADER = "retry-after";
    static final Set<Integer> RETRY_STATUSES = Set.of(429, 500, 502, 503, 504);
    static final int RATE_LIMITED = 429;
    static final Set<String> SAFE_VERBS = Set.of("GET");
    static final long PAGE_LIMIT = 100;
    static final String MISSING_KEY_CODE = "missing_api_key";
    static final String MISSING_PARAMETER_CODE = "missing_parameter";
    static final String NETWORK_CODE = "network_error";
    static final String TIMEOUT_CODE = "timeout";
    static final String UNEXPECTED_CODE = "unexpected_response";
    static final String INVALID_SIGNATURE_CODE = "invalid_signature";
    static final String ABORTED_CODE = "aborted";
    static final String INVALID_OPTION_CODE = "invalid_option";
    static final String NETWORK_MESSAGE = "The API could not be reached.";
    static final String TIMEOUT_MESSAGE = "The API did not answer in time.";
    static final String ABORTED_MESSAGE = "The call was given up before the API answered.";
    static final String UNEXPECTED_MESSAGE = "The API answered with something unexpected.";
    static final String INVALID_ADDRESS_MESSAGE = "Give the API an address that starts with https://, or http:// on this computer.";
    static final String INVALID_KEY_MESSAGE = "The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard.";
    static final String NO_SECRET_MESSAGE = "No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint.";
    static final String SIGNATURE_MISSING_MESSAGE = "The webhook has no signature, or one that cannot be read.";
    static final String SIGNATURE_OLD_MESSAGE = "The webhook is too old, or the clocks are too far apart.";
    static final String SIGNATURE_WRONG_MESSAGE = "The signature does not match: the secret is wrong or the body was changed.";
    static final String SIGNATURE_BODY_MESSAGE = "The webhook body is not the JSON of an event.";
    static final Map<String, List<String>> LISTS = Map.ofEntries(
        Map.entry("emails.list", List.of("limit", "offset", "after", "before")),
        Map.entry("broadcasts.list", List.of("limit", "offset", "after", "before")),
        Map.entry("audiences.list", List.of("limit", "offset", "after", "before")),
        Map.entry("templates.list", List.of("limit", "offset", "after", "before")),
        Map.entry("templates.versions", List.of("limit", "offset")),
        Map.entry("templates.starters", List.of("limit", "offset")),
        Map.entry("automations.list", List.of("limit", "offset", "after", "before")),
        Map.entry("automations.versions", List.of("limit", "offset")),
        Map.entry("runs.list", List.of("limit", "offset", "after", "before")),
        Map.entry("events.list", List.of("limit", "offset", "after", "before")),
        Map.entry("domains.list", List.of("limit", "offset", "after", "before")),
        Map.entry("apiKeys.list", List.of("limit", "offset", "after", "before")),
        Map.entry("webhooks.list", List.of("limit", "offset", "after", "before")),
        Map.entry("webhooks.deliveries", List.of("limit", "offset", "after", "before")),
        Map.entry("imports.list", List.of("limit", "offset", "after", "before")),
        Map.entry("images.list", List.of("limit", "offset", "after", "before")),
        Map.entry("contacts.list", List.of("limit", "offset", "after", "before")),
        Map.entry("contactProperties.list", List.of("limit", "offset", "after", "before")),
        Map.entry("topics.list", List.of("limit", "offset", "after", "before")),
        Map.entry("suppressions.list", List.of("limit", "cursor")),
        Map.entry("inbound.list", List.of("limit", "offset", "after", "before")),
        Map.entry("inboxes.list", List.of("limit", "offset", "after", "before")),
        Map.entry("threads.list", List.of("limit", "offset", "after", "before")),
        Map.entry("threads.emails", List.of("limit", "offset", "after", "before")),
        Map.entry("drafts.list", List.of("limit", "offset", "after", "before")),
        Map.entry("logs.list", List.of("limit", "offset", "after", "before")),
        Map.entry("members.list", List.of("limit", "offset", "after", "before"))
    );

    private Constants() {
    }
}
