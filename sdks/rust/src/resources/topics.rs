use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Topics<'a> {
    client: &'a Client,
}

impl<'a> Topics<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("topics.create", "POST", "/v1/topics", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("topics.list", "GET", "/v1/topics", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("topics.get", "GET", "/v1/topics/:id", Some(id), None, None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("topics.update", "PATCH", "/v1/topics/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("topics.remove", "DELETE", "/v1/topics/:id", Some(id), None, None)
    }
}
