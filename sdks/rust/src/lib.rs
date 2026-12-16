#![forbid(unsafe_code)]
#![doc = include_str!("../README.md")]

mod client;
#[rustfmt::skip]
mod constants;
mod error;
mod paging;
#[rustfmt::skip]
pub mod resources;
mod text;
pub mod webhook;

#[cfg(test)]
mod tests;

pub use client::{Client, ClientBuilder};
pub use error::Error;
pub use paging::{each, Pages};
pub use serde_json::{json, Value};

pub const VERSION: &str = constants::VERSION;
