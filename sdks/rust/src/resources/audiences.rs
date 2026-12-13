use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Audiences<'a> {
    client: &'a Client,
}

impl<'a> Audiences<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("audiences.create", "POST", "/v1/audiences", None, Some(input), None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("audiences.list", "GET", "/v1/audiences", None, input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("audiences.get", "GET", "/v1/audiences/:id", Some(id), None, None)
    }

    pub fn update(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("audiences.update", "PATCH", "/v1/audiences/:id", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("audiences.remove", "DELETE", "/v1/audiences/:id", Some(id), None, None)
    }

    pub fn join(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("audiences.join", "POST", "/v1/audiences/:id/contacts/:contact", Some(id), Some(input), None)
    }

    pub fn leave(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("audiences.leave", "DELETE", "/v1/audiences/:id/contacts/:contact", Some(id), Some(input), None)
    }
}
