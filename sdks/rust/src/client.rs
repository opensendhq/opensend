use std::env;
use std::fmt;
use std::time::Duration;

use serde_json::{Map, Value};
use ureq::http::{Request, Uri};

use crate::constants;
use crate::error::Error;
use crate::text::{form_text, segment_text, text_of};

const LOOPBACK: [&str; 3] = ["localhost", "127.0.0.1", "::1"];
const BODY_VERBS: [&str; 3] = ["POST", "PATCH", "PUT"];
const REDIRECTS: [u16; 5] = [301, 302, 303, 307, 308];
const DOT_SEGMENTS: [&str; 2] = [".", ".."];
const HTTPS: &str = "https";
const HTTP: &str = "http";
const JSON_TYPE: &str = "application/json";
const ID: &str = "id";
const TIMEOUT_MAX_MS: u128 = 2_147_483_647;
const INVALID_TIMEOUT: &str =
    "Give the timeout as a duration above 0 and up to 2147483.647 seconds.";
const INVALID_INPUT: &str = "Give the input of a call as a JSON object.";
const INVALID_VALUE: &str = "A value of the call cannot go into an address or a request header.";

#[derive(Clone)]
pub struct Client {
    api_key: String,
    base_url: String,
    timeout: Duration,
    agent: ureq::Agent,
}

#[derive(Clone, Default)]
pub struct ClientBuilder {
    api_key: Option<String>,
    base_url: Option<String>,
    timeout: Option<Duration>,
}

fn invalid(message: &str) -> Error {
    Error::new(message, constants::INVALID_OPTION_CODE)
}

fn missing_key() -> Error {
    let message = format!(
        "Give an API key: Client::with_key(key), or set {}.",
        constants::KEY_ENV
    );
    Error::new(message, constants::MISSING_KEY_CODE)
}

fn redirected() -> String {
    format!(
        "The API answered with a redirect, which the client does not follow, so the key never goes to another address. Check the base URL or {}.",
        constants::URL_ENV
    )
}

fn address(given: &str) -> Result<String, Error> {
    if given.is_empty() {
        return Ok(constants::DEFAULT_URL.to_string());
    }
    let refused = || invalid(constants::INVALID_ADDRESS_MESSAGE);
    if given
        .chars()
        .any(|letter| letter <= ' ' || letter == '\u{7f}')
    {
        return Err(refused());
    }
    let parsed = given.parse::<Uri>().map_err(|_| refused())?;
    let scheme = parsed.scheme_str().unwrap_or_default().to_ascii_lowercase();
    let authority = parsed
        .authority()
        .map(|held| held.as_str())
        .unwrap_or_default();
    let host = parsed
        .host()
        .unwrap_or_default()
        .trim_matches(['[', ']'])
        .to_ascii_lowercase();
    let port = authority
        .rsplit_once(':')
        .map(|(_, port)| port)
        .filter(|port| !port.contains(']'));
    let ported = port.is_none_or(|port| port.parse::<u16>().is_ok_and(|port| port > 0));
    let secure = scheme == HTTPS || (scheme == HTTP && LOOPBACK.contains(&host.as_str()));
    if !secure || host.is_empty() || !ported || authority.contains('@') {
        return Err(refused());
    }
    Ok(format!("{scheme}{}", &given[scheme.len()..]))
}

fn wait_of(given: Option<Duration>) -> Result<Duration, Error> {
    match given {
        None => Ok(Duration::from_secs(constants::TIMEOUT_SECONDS)),
        Some(timeout) if !timeout.is_zero() && timeout.as_millis() <= TIMEOUT_MAX_MS => Ok(timeout),
        Some(_) => Err(invalid(INVALID_TIMEOUT)),
    }
}

fn segment(name: &str, param: &str, values: &mut Map<String, Value>) -> Result<String, Error> {
    let text = match values.get(param) {
        None | Some(Value::Null) => String::new(),
        Some(value) => text_of(value),
    };
    if text.is_empty() {
        let message = format!("{name} needs {param}.");
        return Err(Error::new(message, constants::MISSING_PARAMETER_CODE));
    }
    if DOT_SEGMENTS.contains(&text.as_str()) {
        let message = format!("{name} cannot take . or .. as {param}.");
        return Err(Error::new(message, constants::MISSING_PARAMETER_CODE));
    }
    values.remove(param);
    Ok(segment_text(&text))
}

fn filled(name: &str, path: &str, values: &mut Map<String, Value>) -> Result<String, Error> {
    let mut parts = Vec::new();
    for part in path.split('/') {
        match part.strip_prefix(':') {
            Some(param) => parts.push(segment(name, param, values)?),
            None => parts.push(part.to_string()),
        }
    }
    Ok(parts.join("/"))
}

fn query(values: &Map<String, Value>) -> String {
    let mut pairs = Vec::new();
    for (name, value) in values {
        let items = match value {
            Value::Null => continue,
            Value::Array(items) => items.iter().collect::<Vec<_>>(),
            single => vec![single],
        };
        for item in items {
            pairs.push(format!("{}={}", form_text(name), form_text(&text_of(item))));
        }
    }
    if pairs.is_empty() {
        String::new()
    } else {
        format!("?{}", pairs.join("&"))
    }
}

fn lost(error: ureq::Error) -> Error {
    let late = matches!(error, ureq::Error::Timeout(_));
    if late {
        Error::new(constants::TIMEOUT_MESSAGE, constants::TIMEOUT_CODE).caused(error)
    } else {
        Error::new(constants::NETWORK_MESSAGE, constants::NETWORK_CODE).caused(error)
    }
}

fn unexpected(status: u16, request_id: Option<String>) -> Error {
    Error::new(constants::UNEXPECTED_MESSAGE, constants::UNEXPECTED_CODE)
        .answered(status, None, request_id)
}

fn textual(detail: Option<&Value>, name: &str) -> Option<String> {
    detail
        .and_then(|held| held.get(name))
        .and_then(Value::as_str)
        .filter(|text| !text.is_empty())
        .map(str::to_string)
}

fn refusal(text: &str, status: u16, request_id: Option<String>) -> Error {
    let parsed = serde_json::from_str::<Value>(text).ok();
    let detail = parsed
        .as_ref()
        .and_then(|held| held.get("error"))
        .filter(|held| held.is_object());
    let message =
        textual(detail, "message").unwrap_or_else(|| constants::UNEXPECTED_MESSAGE.to_string());
    let code = textual(detail, "code").unwrap_or_else(|| constants::UNEXPECTED_CODE.to_string());
    let given = textual(detail, "requestId").or(request_id);
    Error::new(message, code).answered(status, textual(detail, "type"), given)
}

fn answered(status: u16, text: &str, request_id: Option<String>) -> Result<Value, Error> {
    if REDIRECTS.contains(&status) {
        let error = Error::new(redirected(), constants::UNEXPECTED_CODE);
        return Err(error.answered(status, None, request_id));
    }
    if !(200..=299).contains(&status) {
        return Err(refusal(text, status, request_id));
    }
    match serde_json::from_str::<Value>(text) {
        Ok(answer) if answer.is_object() => Ok(answer),
        Ok(_) => Err(unexpected(status, request_id)),
        Err(error) => Err(unexpected(status, request_id).caused(error)),
    }
}

impl Client {
    pub fn new() -> Result<Self, Error> {
        Self::builder().build()
    }

    pub fn with_key(api_key: impl Into<String>) -> Result<Self, Error> {
        Self::builder().api_key(api_key).build()
    }

    pub fn builder() -> ClientBuilder {
        ClientBuilder::default()
    }

    pub fn base_url(&self) -> &str {
        &self.base_url
    }

    pub fn timeout(&self) -> Duration {
        self.timeout
    }

    pub(crate) fn transmit(
        &self,
        name: &str,
        verb: &str,
        path: &str,
        id: Option<&str>,
        input: Option<Value>,
        idempotency_key: Option<&str>,
    ) -> Result<Value, Error> {
        let mut values = match input {
            None | Some(Value::Null) => Map::new(),
            Some(Value::Object(held)) => held,
            Some(_) => return Err(invalid(INVALID_INPUT)),
        };
        if let Some(id) = id {
            values.insert(ID.to_string(), Value::String(id.to_string()));
        }
        let target = filled(name, path, &mut values)?;
        let bodied = BODY_VERBS.contains(&verb);
        let search = if bodied {
            String::new()
        } else {
            query(&values)
        };
        let mut request = Request::builder()
            .method(verb)
            .uri(format!("{}{target}{search}", self.base_url))
            .header("Authorization", format!("Bearer {}", self.api_key))
            .header("Accept", JSON_TYPE)
            .header("User-Agent", constants::AGENT);
        if let Some(key) = idempotency_key.filter(|key| !key.is_empty()) {
            request = request.header(constants::IDEMPOTENCY_HEADER, key);
        }
        let sent = if bodied {
            let body = Value::Object(values).to_string();
            let built = request.header("Content-Type", JSON_TYPE).body(body);
            self.agent.run(built.map_err(|_| invalid(INVALID_VALUE))?)
        } else {
            let built = request.body(());
            self.agent.run(built.map_err(|_| invalid(INVALID_VALUE))?)
        };
        let mut response = sent.map_err(lost)?;
        let status = response.status().as_u16();
        let request_id = response
            .headers()
            .get(constants::REQUEST_ID_HEADER)
            .and_then(|value| value.to_str().ok())
            .map(str::to_string);
        let text = response.body_mut().read_to_string().map_err(lost)?;
        answered(status, &text, request_id)
    }
}

impl fmt::Debug for Client {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.debug_struct(constants::NAME)
            .field("base_url", &self.base_url)
            .field("timeout", &self.timeout)
            .finish()
    }
}

impl fmt::Debug for ClientBuilder {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.debug_struct("ClientBuilder")
            .field("base_url", &self.base_url)
            .field("timeout", &self.timeout)
            .finish()
    }
}

impl ClientBuilder {
    pub fn api_key(mut self, api_key: impl Into<String>) -> Self {
        self.api_key = Some(api_key.into());
        self
    }

    pub fn base_url(mut self, base_url: impl Into<String>) -> Self {
        self.base_url = Some(base_url.into());
        self
    }

    pub fn timeout(mut self, timeout: Duration) -> Self {
        self.timeout = Some(timeout);
        self
    }

    pub fn build(self) -> Result<Client, Error> {
        self.build_with(&|name| env::var(name).ok())
    }

    pub(crate) fn build_with(
        self,
        environment: &dyn Fn(&str) -> Option<String>,
    ) -> Result<Client, Error> {
        let key = self
            .api_key
            .or_else(|| environment(constants::KEY_ENV))
            .unwrap_or_default();
        let key = key.trim();
        if key.is_empty() {
            return Err(missing_key());
        }
        if !key.bytes().all(|byte| (0x21..=0x7e).contains(&byte)) {
            return Err(invalid(constants::INVALID_KEY_MESSAGE));
        }
        let given = self
            .base_url
            .or_else(|| environment(constants::URL_ENV))
            .unwrap_or_default();
        let base_url = address(given.trim().trim_end_matches('/'))?;
        let timeout = wait_of(self.timeout)?;
        let config = ureq::Agent::config_builder()
            .timeout_global(Some(timeout))
            .max_redirects(0)
            .http_status_as_error(false)
            .max_idle_connections(0)
            .build();
        Ok(Client {
            api_key: key.to_string(),
            base_url,
            timeout,
            agent: ureq::Agent::new_with_config(config),
        })
    }
}
