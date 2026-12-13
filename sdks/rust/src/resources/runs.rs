use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Runs<'a> {
    client: &'a Client,
}

impl<'a> Runs<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn list(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("runs.list", "GET", "/v1/automations/:automationId/runs", None, Some(input), None)
    }

    pub fn get(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("runs.get", "GET", "/v1/automations/:automationId/runs/:id", Some(id), Some(input), None)
    }

    pub fn cancel(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("runs.cancel", "POST", "/v1/automations/:automationId/runs/:id/cancel", Some(id), Some(input), None)
    }

    pub fn retry(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("runs.retry", "POST", "/v1/automations/:automationId/runs/:id/retry", Some(id), Some(input), None)
    }
}
