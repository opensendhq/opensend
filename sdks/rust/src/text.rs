use serde_json::Value;

const PLAIN_DIGITS: i32 = 21;
const SMALL_POWER: i32 = -6;
const SEGMENT_KEPT: &str = "-_.!~*'()";
const FORM_KEPT: &str = "*-._";

fn encoded(text: &str, kept: &str, space: Option<char>) -> String {
    let mut out = String::with_capacity(text.len());
    for byte in text.bytes() {
        let letter = byte as char;
        if byte.is_ascii_alphanumeric() || kept.contains(letter) {
            out.push(letter);
        } else if byte == b' ' && space.is_some() {
            out.extend(space);
        } else {
            out.push_str(&format!("%{byte:02X}"));
        }
    }
    out
}

pub(crate) fn segment_text(text: &str) -> String {
    encoded(text, SEGMENT_KEPT, None)
}

pub(crate) fn form_text(text: &str) -> String {
    encoded(text, FORM_KEPT, Some('+'))
}

fn positioned(digits: &str, power: i32) -> String {
    let size = digits.len() as i32;
    if size <= power && power <= PLAIN_DIGITS {
        return format!("{digits}{}", "0".repeat((power - size) as usize));
    }
    if power > 0 && power <= PLAIN_DIGITS {
        let (whole, rest) = digits.split_at(power as usize);
        return format!("{whole}.{rest}");
    }
    if power > SMALL_POWER && power <= 0 {
        return format!("0.{}{digits}", "0".repeat((-power) as usize));
    }
    let head = if size == 1 {
        digits.to_string()
    } else {
        format!("{}.{}", &digits[..1], &digits[1..])
    };
    let sign = if power > 0 { '+' } else { '-' };
    format!("{head}e{sign}{}", (power - 1).abs())
}

pub(crate) fn number_text(value: f64) -> String {
    if value.is_nan() {
        return "NaN".to_string();
    }
    if value.is_infinite() {
        return if value > 0.0 { "Infinity" } else { "-Infinity" }.to_string();
    }
    if value == 0.0 {
        return "0".to_string();
    }
    let shortest = format!("{:e}", value.abs());
    let (mantissa, exponent) = shortest.split_once('e').unwrap_or((shortest.as_str(), "0"));
    let digits = mantissa.replace('.', "");
    let digits = digits.trim_end_matches('0');
    let power = exponent.parse::<i32>().unwrap_or(0) + 1;
    let sign = if value < 0.0 { "-" } else { "" };
    format!("{sign}{}", positioned(digits, power))
}

pub(crate) fn text_of(value: &Value) -> String {
    match value {
        Value::Null => "null".to_string(),
        Value::String(text) => text.clone(),
        Value::Bool(flag) => flag.to_string(),
        Value::Number(number) if number.is_f64() => number_text(number.as_f64().unwrap_or(0.0)),
        Value::Number(number) => number.to_string(),
        other => other.to_string(),
    }
}
