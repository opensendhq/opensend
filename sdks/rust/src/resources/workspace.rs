use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Workspace<'a> {
    client: &'a Client,
}

impl<'a> Workspace<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn get(&self) -> Result<Value, Error> {
        self.client.transmit("workspace.get", "GET", "/v1/workspace", None, None, None)
    }

    pub fn update(&self, input: impl Into<Option<Value>>) -> Result<Value, Error> {
        self.client.transmit("workspace.update", "PATCH", "/v1/workspace", None, input.into(), None)
    }
}
