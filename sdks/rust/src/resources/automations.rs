use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Automations<'a> {
    client: &'a Client,
}

impl<'a> Automations<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("automations.create", "POST", "/v1/automations", None, Some(input), None)
    }

    pub fn update(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("automations.update", "PATCH", "/v1/automations/:id", Some(id), input.into(), None)
    }

    pub fn publish(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("automations.publish", "POST", "/v1/automations/:id/publish", Some(id), None, None)
    }

    pub fn pause(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("automations.pause", "POST", "/v1/automations/:id/pause", Some(id), input.into(), None)
    }

    pub fn resume(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("automations.resume", "POST", "/v1/automations/:id/resume", Some(id), None, None)
    }

    pub fn test(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("automations.test", "POST", "/v1/automations/:id/test", Some(id), Some(input), None)
    }

    pub fn enroll(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("automations.enroll", "POST", "/v1/automations/:id/enroll", Some(id), input.into(), None)
    }

    pub fn duplicate(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("automations.duplicate", "POST", "/v1/automations/:id/duplicate", Some(id), input.into(), None)
    }

    pub fn get(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("automations.get", "GET", "/v1/automations/:id", Some(id), None, None)
    }

    pub fn list(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("automations.list", "GET", "/v1/automations", None, input.into(), None)
    }

    pub fn remove(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("automations.remove", "DELETE", "/v1/automations/:id", Some(id), None, None)
    }

    pub fn versions(&self, id: &str, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("automations.versions", "GET", "/v1/automations/:id/versions", Some(id), input.into(), None)
    }

    pub fn version(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("automations.version", "GET", "/v1/automations/:id/versions/:version", Some(id), Some(input), None)
    }

    pub fn restore(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("automations.restore", "POST", "/v1/automations/:id/versions/:version/restore", Some(id), Some(input), None)
    }

    pub fn backfill(&self, id: &str) -> Result<Value, Error> {
        self.client.transmit("automations.backfill", "POST", "/v1/automations/:id/backfill", Some(id), None, None)
    }
}
