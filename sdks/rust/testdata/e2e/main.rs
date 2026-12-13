#![recursion_limit = "512"]

mod calls;
mod examples;

use std::collections::BTreeSet;
use std::io::Read;
use std::process::Command;
use std::time::{Duration, UNIX_EPOCH};

use opensend::{json, webhook, Client, Error, Value};
use regex::Regex;

const TOLERANCE: Duration = Duration::from_secs(300);

struct Run {
    address: String,
    control: String,
    failures: Vec<String>,
}

fn told(error: &Error) -> String {
    format!("{}: {error}", error.code())
}

fn snake(name: &str) -> String {
    let mut out = String::new();
    for letter in name.chars() {
        if letter.is_ascii_uppercase() {
            out.push('_');
        }
        out.push(letter.to_ascii_lowercase());
    }
    out
}

fn difference(got: &Value, wanted: &Value, path: &str) -> String {
    match (got, wanted) {
        (Value::Object(had), Value::Object(asked)) => {
            let keys: BTreeSet<&String> = had.keys().chain(asked.keys()).collect();
            for key in keys {
                let place = format!("{path}.{key}");
                let Some(left) = had.get(key) else {
                    return format!("{place} is missing");
                };
                let Some(right) = asked.get(key) else {
                    return format!("{place} was not expected");
                };
                let found = difference(left, right, &place);
                if !found.is_empty() {
                    return found;
                }
            }
            String::new()
        }
        (Value::Array(held), Value::Array(listed)) => {
            if held.len() != listed.len() {
                let (had, asked) = (held.len(), listed.len());
                return format!("{path} holds {had} items, not {asked}");
            }
            for (at, (left, right)) in held.iter().zip(listed).enumerate() {
                let found = difference(left, right, &format!("{path}[{at}]"));
                if !found.is_empty() {
                    return found;
                }
            }
            String::new()
        }
        _ => {
            let numbers = match (got.as_f64(), wanted.as_f64()) {
                (Some(left), Some(right)) => left == right,
                _ => false,
            };
            if got == wanted || numbers {
                return String::new();
            }
            let place = if path.is_empty() { "the answer" } else { path };
            format!("{place} is {got}, not {wanted}")
        }
    }
}

impl Run {
    fn key(&self, method: Option<&str>) -> Result<String, String> {
        let body = json!({ "method": method }).to_string();
        let mut answer = ureq::post(format!("{}{}", self.address, self.control))
            .header("content-type", "application/json")
            .send(body)
            .map_err(|error| error.to_string())?;
        let text = answer
            .body_mut()
            .read_to_string()
            .map_err(|error| error.to_string())?;
        let parsed: Value = serde_json::from_str(&text).map_err(|error| error.to_string())?;
        let key = parsed["key"].as_str().map(str::to_string);
        key.ok_or_else(|| format!("the world gave no key: {text}"))
    }

    fn client(&self, method: &str) -> Result<Client, String> {
        Client::builder()
            .api_key(self.key(Some(method))?)
            .base_url(&self.address)
            .build()
            .map_err(|error| told(&error))
    }

    fn called(&self, method: &Value) -> Result<Value, String> {
        let name = method["name"].as_str().unwrap_or_default();
        let client = self.client(name)?;
        let id = method["sample"]["id"].as_str().unwrap_or_default();
        let mut rest = method["sample"].as_object().cloned().unwrap_or_default();
        if method["idFirst"].as_bool().unwrap_or(false) {
            rest.remove("id");
        }
        let given = !rest.is_empty();
        let answer = calls::call(&client, name, id, Value::Object(rest), given);
        let answer = answer.ok_or_else(|| "the call was not compiled".to_string())?;
        answer.map_err(|error| told(&error))
    }

    fn shown(&self, method: &Value) -> Result<Value, String> {
        let name = method["name"].as_str().unwrap_or_default();
        let client = self.client(name)?;
        let answer = examples::run(&client, name);
        let answer = answer.ok_or_else(|| "the example was not compiled".to_string())?;
        answer.map_err(|error| told(&error))
    }

    fn checked(&mut self, label: String, answer: Result<Value, String>, wanted: &Value) -> bool {
        let found = match answer {
            Ok(answer) => difference(&answer, wanted, ""),
            Err(reason) => reason,
        };
        if !found.is_empty() {
            self.failures.push(format!("{label}: {found}"));
        }
        found.is_empty()
    }

    fn printed(&self, snippet: &Value, delivery: &Value) -> Result<Vec<String>, String> {
        let name = snippet["name"].as_str().unwrap_or_default();
        let folder = std::env::current_exe().map_err(|error| error.to_string())?;
        let program = folder.with_file_name(snake(name));
        let done = Command::new(program)
            .env("OPENSEND_API_KEY", self.key(None)?)
            .env("OPENSEND_API_URL", &self.address)
            .env("WEBHOOK_SECRET", delivery["secret"].as_str().unwrap_or_default())
            .env("DELIVERY_BODY", delivery["body"].as_str().unwrap_or_default())
            .env("DELIVERY_SIGNATURE", delivery["fresh"].as_str().unwrap_or_default())
            .output()
            .map_err(|error| error.to_string())?;
        if !done.status.success() {
            let said = String::from_utf8_lossy(&done.stderr).trim().to_string();
            return Err(format!("it ended with {}: {said}", done.status));
        }
        let out = String::from_utf8_lossy(&done.stdout).to_string();
        Ok(out.lines().filter(|line| !line.is_empty()).map(str::to_string).collect())
    }

    fn snippet(&self, snippet: &Value, delivery: &Value) -> Result<(), String> {
        let lines = self.printed(snippet, delivery)?;
        let wanted: Vec<&str> = snippet["lines"]
            .as_array()
            .map(|lines| lines.iter().filter_map(Value::as_str).collect())
            .unwrap_or_default();
        let alike = lines.len() == wanted.len()
            && lines.iter().zip(&wanted).all(|(line, pattern)| {
                Regex::new(&format!("^(?:{pattern})$")).is_ok_and(|rule| rule.is_match(line))
            });
        if alike {
            return Ok(());
        }
        let (had, asked) = (lines.join(" | "), wanted.join(" | "));
        Err(format!("printed [{had}], not lines like [{asked}]"))
    }
}

fn delivered(delivery: &Value, signature: &str) -> Result<Value, Error> {
    let body = delivery["body"].as_str().unwrap_or_default();
    let secret = delivery["secret"].as_str().unwrap_or_default();
    if signature != delivery["printed"].as_str().unwrap_or_default() {
        return webhook::verify(body, signature, secret);
    }
    let at = UNIX_EPOCH + Duration::from_secs(delivery["printedAt"].as_u64().unwrap_or(0));
    webhook::verify_with(body, signature, secret, TOLERANCE, at)
}

fn main() {
    let mut text = String::new();
    std::io::stdin().read_to_string(&mut text).expect("a plan");
    let plan: Value = serde_json::from_str(&text).expect("a plan in JSON");
    let mut run = Run {
        address: std::env::var("SDK_E2E_URL").unwrap_or_default(),
        control: plan["control"].as_str().unwrap_or_default().to_string(),
        failures: Vec::new(),
    };
    let none = Vec::new();
    let methods = plan["methods"].as_array().unwrap_or(&none);
    let (mut called, mut shown, mut snippets, mut webhooks) = (0, 0, 0, 0);

    for method in methods {
        let name = method["name"].as_str().unwrap_or_default().to_string();
        let answer = run.called(method);
        if answer.is_ok() {
            called += 1;
        }
        run.checked(name, answer, &method["expected"]);
    }

    for method in methods.iter().filter(|method| !method["example"].is_null()) {
        let name = method["name"].as_str().unwrap_or_default();
        let answer = run.shown(method);
        if answer.is_ok() {
            shown += 1;
        }
        run.checked(format!("the example of {name}"), answer, &method["expected"]);
    }

    let delivery = &plan["delivery"];
    for snippet in plan["snippets"].as_array().unwrap_or(&none) {
        let name = snippet["name"].as_str().unwrap_or_default();
        match run.snippet(snippet, delivery) {
            Ok(()) => snippets += 1,
            Err(reason) => run.failures.push(format!("{name}: {reason}")),
        }
    }

    let body = delivery["body"].as_str().unwrap_or_default();
    let secret = delivery["secret"].as_str().unwrap_or_default();
    let fresh = delivery["fresh"].as_str().unwrap_or_default();
    let event: Value = serde_json::from_str(body).unwrap_or_default();
    for signature in [delivery["printed"].as_str().unwrap_or_default(), fresh] {
        match delivered(delivery, signature) {
            Ok(verified) if verified["id"] == event["id"] => webhooks += 1,
            Ok(verified) => {
                let id = &verified["id"];
                run.failures.push(format!("the delivery {signature} gave the event {id}"));
            }
            Err(error) => {
                let reason = told(&error);
                run.failures.push(format!("the delivery {signature}: {reason}"));
            }
        }
    }
    match webhook::verify(format!("{body} "), fresh, secret) {
        Ok(_) => run.failures.push("a changed delivery was taken".to_string()),
        Err(error) if error.code() != "invalid_signature" => {
            let code = error.code();
            run.failures.push(format!("a changed delivery was refused with {code}"));
        }
        Err(_) => {}
    }
    if webhook::SIGNATURE_HEADER != webhook::SIGNATURE_HEADER.to_lowercase() {
        run.failures.push("the signature header is not lower case".to_string());
    }

    let summary = json!({
        "methods": called,
        "examples": shown,
        "snippets": snippets,
        "webhooks": webhooks,
        "failures": run.failures,
    });
    println!("{summary}");
    std::process::exit(if run.failures.is_empty() { 0 } else { 1 });
}
