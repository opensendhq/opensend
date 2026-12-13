use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Events<'a> {
    client: &'a Client,
}

impl<'a> Events<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn send(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("events.send", "POST", "/v1/events/send", None, Some(input), None)
    }

    pub fn send_idempotent(&self, input: Value, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("events.send", "POST", "/v1/events/send", None, Some(input), Some(idempotency_key))
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("events.create", "POST", "/v1/events", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("events.list", "GET", "/v1/events", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("events.get", "GET", "/v1/events/:id", Some(id), None, None)
    }

    pub fn update(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("events.update", "PATCH", "/v1/events/:id", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("events.remove", "DELETE", "/v1/events/:id", Some(id), None, None)
    }
}
