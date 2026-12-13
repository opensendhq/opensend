use serde_json::Value;

use crate::client::Client;
use crate::error::Error;

#[derive(Clone, Copy, Debug)]
pub struct Billing<'a> {
    client: &'a Client,
}

impl<'a> Billing<'a> {
    pub(crate) fn new(client: &'a Client) -> Self {
        Self { client }
    }

    pub fn plans(&self) -> Result<Value, Error> {
        self.client.transmit("billing.plans", "GET", "/v1/billing/plans", None, None, None)
    }

    pub fn checkout(&self, input: Value) -> Result<Value, Error> {
        self.client.transmit("billing.checkout", "POST", "/v1/billing/checkout", None, Some(input), None)
    }

    pub fn portal(&self) -> Result<Value, Error> {
        self.client.transmit("billing.portal", "POST", "/v1/billing/portal", None, None, None)
    }

    pub fn invoices(&self) -> Result<Value, Error> {
        self.client.transmit("billing.invoices", "GET", "/v1/billing/invoices", None, None, None)
    }
}
