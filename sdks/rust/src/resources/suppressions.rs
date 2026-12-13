use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Suppressions<'a> {
    client: &'a Client,
}

impl<'a> Suppressions<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("suppressions.create", "POST", "/v1/suppressions", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("suppressions.list", "GET", "/v1/suppressions", None, input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("suppressions.remove", "DELETE", "/v1/suppressions/:id", Some(id), None, None)
    }
}
