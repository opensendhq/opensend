use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Emails<'a> {
    client: &'a Client,
}

impl<'a> Emails<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn send(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("emails.send", "POST", "/v1/emails", None, Some(input), None)
    }

    pub fn send_idempotent(&self, input: Value, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("emails.send", "POST", "/v1/emails", None, Some(input), Some(idempotency_key))
    }

    pub fn batch(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("emails.batch", "POST", "/v1/emails/batch", None, Some(input), None)
    }

    pub fn batch_idempotent(&self, input: Value, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("emails.batch", "POST", "/v1/emails/batch", None, Some(input), Some(idempotency_key))
    }

    pub fn update(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("emails.update", "PATCH", "/v1/emails/:id", Some(id), Some(input), None)
    }

    pub fn cancel(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("emails.cancel", "POST", "/v1/emails/:id/cancel", Some(id), None, None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("emails.get", "GET", "/v1/emails/:id", Some(id), None, None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("emails.list", "GET", "/v1/emails", None, input.into(), None)
    }
}
