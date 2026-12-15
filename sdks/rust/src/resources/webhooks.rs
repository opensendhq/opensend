use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Webhooks<'a> {
    client: &'a Client,
}

impl<'a> Webhooks<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("webhooks.create", "POST", "/v1/webhooks", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("webhooks.list", "GET", "/v1/webhooks", None, input.into(), None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("webhooks.update", "PATCH", "/v1/webhooks/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("webhooks.remove", "DELETE", "/v1/webhooks/:id", Some(id), None, None)
    }

    pub fn test(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("webhooks.test", "POST", "/v1/webhooks/:id/test", Some(id), None, None)
    }

    pub fn deliveries(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("webhooks.deliveries", "GET", "/v1/webhooks/:id/deliveries", Some(id), input.into(), None)
    }

    pub fn redeliver(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("webhooks.redeliver", "POST", "/v1/webhooks/:id/deliveries/:deliveryId/redeliver", Some(id), Some(input), None)
    }
}
