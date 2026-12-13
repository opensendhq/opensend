use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Images<'a> {
    client: &'a Client,
}

impl<'a> Images<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn add(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("images.add", "POST", "/v1/images", None, Some(input), None)
    }

    pub fn upload(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("images.upload", "POST", "/v1/images/upload", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("images.list", "GET", "/v1/images", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("images.get", "GET", "/v1/images/:id", Some(id), None, None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("images.remove", "DELETE", "/v1/images/:id", Some(id), None, None)
    }
}
