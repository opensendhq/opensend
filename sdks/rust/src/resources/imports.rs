use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Imports<'a> {
    client: &'a Client,
}

impl<'a> Imports<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn inspect(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("imports.inspect", "POST", "/v1/imports/inspect", None, Some(input), None)
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("imports.create", "POST", "/v1/imports", None, Some(input), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("imports.get", "GET", "/v1/imports/:id", Some(id), None, None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("imports.list", "GET", "/v1/imports", None, input.into(), None)
    }

    pub fn cancel(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("imports.cancel", "POST", "/v1/imports/:id/cancel", Some(id), None, None)
    }
}
