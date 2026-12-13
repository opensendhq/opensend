use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Metrics<'a> {
    client: &'a Client,
}

impl<'a> Metrics<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn get(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("metrics.get", "GET", "/v1/metrics", None, input.into(), None)
    }

    pub fn inspect(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("metrics.inspect", "GET", "/v1/metrics/statistics", None, input.into(), None)
    }
}
