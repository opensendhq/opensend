use std::collections::HashMap;

use opensend::webhook;

fn handle(body: &[u8], headers: &HashMap<String, String>) -> String {
    let signature = headers.get(webhook::SIGNATURE_HEADER).map(String::as_str);
    let secret = std::env::var("WEBHOOK_SECRET").unwrap_or_default();
    match webhook::verify(body, signature.unwrap_or_default(), &secret) {
        Ok(received) => {
            if received["type"] == "email.bounced" {
                println!("{} {}", received["data"]["emailId"], received["data"]["detail"]);
            }
            "200 ok".to_string()
        }
        Err(error) => format!("400 {error}"),
    }
}
