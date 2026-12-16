use serde_json::Value;

const PLAIN_DIGITS: i32 = 21;
const SMALL_POWER: i32 = -6;
const SEGMENT_KEPT: &str = "-_.!~*'()";
const FORM_KEPT: &str = "*-._";
const MONTHS: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const GMT: &str = "GMT";
const SECONDS_PER_DAY: i64 = 86_400;
const DAYS_PER_ERA: i64 = 146_097;
const YEARS_PER_ERA: i64 = 400;
const DAYS_BEFORE_EPOCH: i64 = 719_468;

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

fn days_from_civil(year: i64, month: i64, day: i64) -> i64 {
    let year = if month <= 2 { year - 1 } else { year };
    let era = year.div_euclid(YEARS_PER_ERA);
    let of_era = year - era * YEARS_PER_ERA;
    let of_year = (153 * ((month + 9) % 12) + 2) / 5 + day - 1;
    let of_cycle = of_era * 365 + of_era / 4 - of_era / 100 + of_year;
    era * DAYS_PER_ERA + of_cycle - DAYS_BEFORE_EPOCH
}

pub(crate) fn http_date_seconds(text: &str) -> Option<i64> {
    let mut parts = text.split(' ');
    let (_, day, month, year, clock, zone) = (
        parts.next()?,
        parts.next()?,
        parts.next()?,
        parts.next()?,
        parts.next()?,
        parts.next()?,
    );
    if parts.next().is_some() || zone != GMT {
        return None;
    }
    let day = day
        .parse::<i64>()
        .ok()
        .filter(|day| (1..=31).contains(day))?;
    let month = MONTHS.iter().position(|name| *name == month)? as i64 + 1;
    let year = year.parse::<i64>().ok()?;
    let mut units = clock.split(':').map(|unit| unit.parse::<i64>().ok());
    let (hour, minute, second) = (units.next()??, units.next()??, units.next()??);
    if units.next().is_some()
        || !(0..24).contains(&hour)
        || !(0..60).contains(&minute)
        || !(0..=60).contains(&second)
    {
        return None;
    }
    Some(days_from_civil(year, month, day) * SECONDS_PER_DAY + hour * 3600 + minute * 60 + second)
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
