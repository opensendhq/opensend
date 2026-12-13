use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Inbound<'a> {
    client: &'a Client,
}

impl<'a> Inbound<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("inbound.list", "GET", "/v1/inbound", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("inbound.get", "GET", "/v1/inbound/:id", Some(id), None, None)
    }

    pub fn attachments(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("inbound.attachments", "GET", "/v1/inbound/:id/attachments", Some(id), None, None)
    }

    pub fn attachment(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("inbound.attachment", "GET", "/v1/inbound/:id/attachments/:attachment", Some(id), Some(input), None)
    }

    pub fn update(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("inbound.update", "PATCH", "/v1/inbound/:id", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("inbound.remove", "DELETE", "/v1/inbound/:id", Some(id), None, None)
    }
}
