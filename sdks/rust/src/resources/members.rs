use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Members<'a> {
    client: &'a Client,
}

impl<'a> Members<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn invite(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("members.invite", "POST", "/v1/members", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("members.list", "GET", "/v1/members", None, input.into(), None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("members.update", "PATCH", "/v1/members/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("members.remove", "DELETE", "/v1/members/:id", Some(id), None, None)
    }
}
