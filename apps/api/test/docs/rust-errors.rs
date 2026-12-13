use opensend::{json, Client};

let opensend = Client::new()?;

match opensend.domains().create(json!({"name": "mail.example.com"})) {
    Err(error) if error.code() == "domain_taken" => {
        let status = error.status().unwrap_or_default();
        println!("{error} {status} {}", error.request_id().unwrap_or_default());
    }
    other => {
        other?;
    }
}
