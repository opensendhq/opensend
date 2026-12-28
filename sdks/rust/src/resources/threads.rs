use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Threads<'a> {
    client: &'a Client,
}

impl<'a> Threads<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("threads.list", "GET", "/v1/threads", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("threads.get", "GET", "/v1/threads/:id", Some(id), None, None)
    }

    pub fn emails(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("threads.emails", "GET", "/v1/threads/:id/emails", Some(id), input.into(), None)
    }

    pub fn reply(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("threads.reply", "POST", "/v1/threads/:id/reply", Some(id), input.into(), None)
    }

    pub fn reply_idempotent(&self, id: &str, input: impl Into<Option<Value>>, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("threads.reply", "POST", "/v1/threads/:id/reply", Some(id), input.into(), Some(idempotency_key))
    }

    pub fn forward(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("threads.forward", "POST", "/v1/threads/:id/forward", Some(id), Some(input), None)
    }

    pub fn forward_idempotent(&self, id: &str, input: Value, idempotency_key: &str) -> Result<Value, Error> {
        self.client.transmit("threads.forward", "POST", "/v1/threads/:id/forward", Some(id), Some(input), Some(idempotency_key))
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("threads.update", "PATCH", "/v1/threads/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("threads.remove", "DELETE", "/v1/threads/:id", Some(id), None, None)
    }
}
