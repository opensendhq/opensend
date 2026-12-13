use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Broadcasts<'a> {
    client: &'a Client,
}

impl<'a> Broadcasts<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("broadcasts.create", "POST", "/v1/broadcasts", None, Some(input), None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("broadcasts.update", "PATCH", "/v1/broadcasts/:id", Some(id), input.into(), None)
    }

    pub fn edit(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("broadcasts.edit", "POST", "/v1/broadcasts/:id/edit", Some(id), Some(input), None)
    }

    pub fn send(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("broadcasts.send", "POST", "/v1/broadcasts/:id/send", Some(id), input.into(), None)
    }

    pub fn test(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("broadcasts.test", "POST", "/v1/broadcasts/:id/test", Some(id), Some(input), None)
    }

    pub fn duplicate(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("broadcasts.duplicate", "POST", "/v1/broadcasts/:id/duplicate", Some(id), input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("broadcasts.get", "GET", "/v1/broadcasts/:id", Some(id), None, None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("broadcasts.list", "GET", "/v1/broadcasts", None, input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("broadcasts.remove", "DELETE", "/v1/broadcasts/:id", Some(id), None, None)
    }
}
