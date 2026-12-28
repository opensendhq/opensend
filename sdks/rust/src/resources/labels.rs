use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Labels<'a> {
    client: &'a Client,
}

impl<'a> Labels<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("labels.create", "POST", "/v1/inboxes/:id/labels", Some(id), Some(input), None)
    }

    pub fn update(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("labels.update", "PATCH", "/v1/inboxes/:id/labels/:label", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("labels.remove", "DELETE", "/v1/inboxes/:id/labels/:label", Some(id), Some(input), None)
    }
}
