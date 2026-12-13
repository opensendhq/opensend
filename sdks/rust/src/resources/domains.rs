use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Domains<'a> {
    client: &'a Client,
}

impl<'a> Domains<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("domains.create", "POST", "/v1/domains", None, Some(input), None)
    }

    pub fn verify(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("domains.verify", "POST", "/v1/domains/:id/verify", Some(id), None, None)
    }

    pub fn connections(&self) -> Result<Value, Error> {
        self.client.transmit("domains.connections", "GET", "/v1/domains/connections", None, None, None)
    }

    pub fn connect(&self) -> Result<Value, Error> {
        self.client.transmit("domains.connect", "POST", "/v1/domains/connections", None, None, None)
    }

    pub fn disconnect(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("domains.disconnect", "DELETE", "/v1/domains/connections/:id", Some(id), None, None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("domains.get", "GET", "/v1/domains/:id", Some(id), None, None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("domains.list", "GET", "/v1/domains", None, input.into(), None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("domains.update", "PATCH", "/v1/domains/:id", Some(id), input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("domains.remove", "DELETE", "/v1/domains/:id", Some(id), None, None)
    }

    pub fn dns(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("domains.dns", "GET", "/v1/domains/:id/dns", Some(id), None, None)
    }

    pub fn publish(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("domains.publish", "POST", "/v1/domains/:id/publish", Some(id), input.into(), None)
    }
}
