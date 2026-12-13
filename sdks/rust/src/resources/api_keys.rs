use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct ApiKeys<'a> {
    client: &'a Client,
}

impl<'a> ApiKeys<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("apiKeys.create", "POST", "/v1/api-keys", None, Some(input), None)
    }

    pub fn enroll(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("apiKeys.enroll", "POST", "/v1/api-keys/enroll", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("apiKeys.list", "GET", "/v1/api-keys", None, input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("apiKeys.remove", "DELETE", "/v1/api-keys/:id", Some(id), None, None)
    }
}
