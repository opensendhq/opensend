use axum::{
    body::Bytes,
    extract::State,
    http::{HeaderMap, StatusCode},
    routing::post,
    Json, Router,
};
use opensend::{json, webhook, Client, Value};
use tokio::{net::TcpListener, task::spawn_blocking};

async fn send(State(opensend): State<Client>) -> Result<Json<Value>, (StatusCode, String)> {
    let email = spawn_blocking(move || {
        opensend.emails().send(json!({
            "from": "Acme <hello@mail.example.com>",
            "to": "ada@example.com",
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
        }))
    })
    .await
    .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?
    .map_err(|error| (StatusCode::BAD_GATEWAY, error.to_string()))?;

    Ok(Json(json!({ "id": email["id"], "status": email["status"] })))
}

async fn email_webhook(headers: HeaderMap, body: Bytes) -> (StatusCode, String) {
    let signature = headers
        .get(webhook::SIGNATURE_HEADER)
        .and_then(|value| value.to_str().ok())
        .unwrap_or_default();
    let secret = std::env::var("WEBHOOK_SECRET").unwrap_or_default();

    match webhook::verify(&body, signature, &secret) {
        Ok(event) => {
            if event["type"] == "email.bounced" {
                println!("{} {}", event["data"]["emailId"], event["data"]["detail"]);
            }
            (StatusCode::OK, "ok".to_string())
        }
        Err(error) => (StatusCode::BAD_REQUEST, error.to_string()),
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let app = Router::new()
        .route("/api/send", post(send))
        .route("/api/webhooks/email", post(email_webhook))
        .with_state(Client::new()?);

    axum::serve(TcpListener::bind("127.0.0.1:3000").await?, app).await?;
    Ok(())
}
