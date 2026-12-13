use std::time::Duration;

use opensend::Client;

let opensend = Client::builder()
    .api_key(std::env::var("OPENSEND_API_KEY").unwrap_or_default())
    .base_url("http://localhost:2222")
    .timeout(Duration::from_secs(10))
    .build()?;
