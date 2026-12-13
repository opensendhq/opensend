use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct ContactProperties<'a> {
    client: &'a Client,
}

impl<'a> ContactProperties<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("contactProperties.create", "POST", "/v1/contact-properties", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("contactProperties.list", "GET", "/v1/contact-properties", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("contactProperties.get", "GET", "/v1/contact-properties/:id", Some(id), None, None)
    }

    pub fn update(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("contactProperties.update", "PATCH", "/v1/contact-properties/:id", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("contactProperties.remove", "DELETE", "/v1/contact-properties/:id", Some(id), None, None)
    }
}
