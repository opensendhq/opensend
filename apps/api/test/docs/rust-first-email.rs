use opensend::{json, Client};

let opensend = Client::new()?;

let email = opensend.emails().send(json!({
    "from": "Acme <hello@mail.example.com>",
    "to": "ada@example.com",
    "subject": "Your receipt for November",
    "html": "<p>Thanks for your order.</p>",
}))?;

println!("{} {}", email["id"], email["status"]);
