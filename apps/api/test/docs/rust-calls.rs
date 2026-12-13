use opensend::{json, Client};

let opensend = Client::new()?;

let bounced = opensend.emails().list(json!({"status": "bounced", "limit": 20}))?;

let email = opensend.emails().get("em_02")?;

let moved = opensend.emails().update("em_09", json!({"scheduledAt": "2026-12-05T09:00:00Z"}))?;

let sent = opensend.emails().send_idempotent(
    json!({
        "from": "Acme <hello@mail.example.com>",
        "to": "ada@example.com",
        "subject": "Your receipt for November",
        "text": "Thanks for your order.",
    }),
    "receipt-2026-11-ada",
)?;

println!("{} {} {} {}", bounced["total"], email["status"], moved["scheduledAt"], sent["id"]);
