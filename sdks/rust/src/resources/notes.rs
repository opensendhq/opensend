use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Notes<'a> {
    client: &'a Client,
}

impl<'a> Notes<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn create(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("notes.create", "POST", "/v1/threads/:id/notes", Some(id), Some(input), None)
    }

    pub fn remove(&self, id: &str, input: Value) -> Result<Value, Error> {
        self.client.transmit("notes.remove", "DELETE", "/v1/threads/:id/notes/:note", Some(id), Some(input), None)
    }
}
