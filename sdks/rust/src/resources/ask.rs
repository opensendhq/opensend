use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Ask<'a> {
    client: &'a Client,
}

impl<'a> Ask<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn send(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("ask.send", "POST", "/v1/ask", None, Some(input), None)
    }
}
