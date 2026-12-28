use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Drafts<'a> {
    client: &'a Client,
}

impl<'a> Drafts<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("drafts.create", "POST", "/v1/drafts", None, input.into(), None)
    }

    pub fn create_idempotent(&self, input: impl Into<Option<Value>>, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("drafts.create", "POST", "/v1/drafts", None, input.into(), Some(idempotency_key))
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("drafts.list", "GET", "/v1/drafts", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("drafts.get", "GET", "/v1/drafts/:id", Some(id), None, None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("drafts.update", "PATCH", "/v1/drafts/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("drafts.remove", "DELETE", "/v1/drafts/:id", Some(id), None, None)
    }

    pub fn send(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("drafts.send", "POST", "/v1/drafts/:id/send", Some(id), input.into(), None)
    }

    pub fn send_idempotent(&self, id: &str, input: impl Into<Option<Value>>, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("drafts.send", "POST", "/v1/drafts/:id/send", Some(id), input.into(), Some(idempotency_key))
    }

    pub fn write(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("drafts.write", "POST", "/v1/drafts/write", None, Some(input), None)
    }
}
