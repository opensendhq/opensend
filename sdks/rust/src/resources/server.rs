use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Server<'a> {
    client: &'a Client,
}

impl<'a> Server<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn get(&self) -> Result<Value, Error> {
        self.client.transmit("server.get", "GET", "/v1/server", None, None, None)
    }

    pub fn inspect(&self) -> Result<Value, Error> {
        self.client.transmit("server.inspect", "GET", "/v1/server/sending", None, None, None)
    }
}
