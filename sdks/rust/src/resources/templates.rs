use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Templates<'a> {
    client: &'a Client,
}

impl<'a> Templates<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("templates.create", "POST", "/v1/templates", None, Some(input), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("templates.get", "GET", "/v1/templates/:id", Some(id), None, None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("templates.list", "GET", "/v1/templates", None, input.into(), None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("templates.update", "PATCH", "/v1/templates/:id", Some(id), input.into(), None)
    }

    pub fn edit(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("templates.edit", "POST", "/v1/templates/:id/edit", Some(id), Some(input), None)
    }

    pub fn publish(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("templates.publish", "POST", "/v1/templates/:id/publish", Some(id), None, None)
    }

    pub fn test(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("templates.test", "POST", "/v1/templates/:id/test", Some(id), Some(input), None)
    }

    pub fn render(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("templates.render", "POST", "/v1/templates/render", None, Some(input), None)
    }

    pub fn duplicate(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("templates.duplicate", "POST", "/v1/templates/:id/duplicate", Some(id), input.into(), None)
    }

    pub fn versions(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("templates.versions", "GET", "/v1/templates/:id/versions", Some(id), input.into(), None)
    }

    pub fn version(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("templates.version", "GET", "/v1/templates/:id/versions/:version", Some(id), Some(input), None)
    }

    pub fn restore(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("templates.restore", "POST", "/v1/templates/:id/versions/:version/restore", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("templates.remove", "DELETE", "/v1/templates/:id", Some(id), None, None)
    }

    pub fn starters(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("templates.starters", "GET", "/v1/template-starters", None, input.into(), None)
    }

    pub fn starter(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("templates.starter", "GET", "/v1/template-starters/:id", Some(id), input.into(), None)
    }
}
