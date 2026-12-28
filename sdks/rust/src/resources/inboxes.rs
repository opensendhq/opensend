use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Inboxes<'a> {
    client: &'a Client,
}

impl<'a> Inboxes<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("inboxes.create", "POST", "/v1/inboxes", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("inboxes.list", "GET", "/v1/inboxes", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("inboxes.get", "GET", "/v1/inboxes/:id", Some(id), None, None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("inboxes.update", "PATCH", "/v1/inboxes/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("inboxes.remove", "DELETE", "/v1/inboxes/:id", Some(id), None, None)
    }
}
