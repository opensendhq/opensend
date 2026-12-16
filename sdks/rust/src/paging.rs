use std::cell::RefCell;
use std::fmt;
use std::vec;

use serde_json::{Map, Value};

use crate::client::{invalid, INVALID_INPUT};
use crate::constants;
use crate::error::Error;

const LIMIT: &str = "limit";
const OFFSET: &str = "offset";
const AFTER: &str = "after";
const BEFORE: &str = "before";
const CURSOR: &str = "cursor";
const ITEMS: &str = "data";
const MORE: &str = "hasMore";
const FOLLOWING: &str = "next";
const ID: &str = "id";
const NOT_A_LIST: &str = "each takes a list call of the client, such as |input| opensend.contacts().list(input), without before.";

type Fields = &'static [&'static str];

thread_local! {
    static LISTING: RefCell<Option<Option<Fields>>> = const { RefCell::new(None) };
}

fn not_a_list() -> Error {
    invalid(NOT_A_LIST)
}

pub(crate) fn listed(name: &str) -> Result<(), Error> {
    LISTING.with(|listing| {
        let mut listing = listing.borrow_mut();
        if !matches!(*listing, Some(None)) {
            return Ok(());
        }
        let fields = constants::LISTS
            .iter()
            .find(|(list, _)| *list == name)
            .map(|(_, fields)| *fields)
            .ok_or_else(not_a_list)?;
        *listing = Some(Some(fields));
        Ok(())
    })
}

pub struct Pages<F> {
    list: F,
    asked: Map<String, Value>,
    refused: Option<Error>,
    fields: Option<Fields>,
    offset: u64,
    items: vec::IntoIter<Value>,
    done: bool,
}

pub fn each<F>(list: F, input: impl Into<Option<Value>>) -> Pages<F>
where
    F: FnMut(Value) -> Result<Value, Error>,
{
    let (asked, refused) = match input.into() {
        None | Some(Value::Null) => (Map::new(), None),
        Some(Value::Object(held)) => (held, None),
        Some(_) => (Map::new(), Some(invalid(INVALID_INPUT))),
    };
    Pages {
        list,
        asked,
        refused,
        fields: None,
        offset: 0,
        items: Vec::new().into_iter(),
        done: false,
    }
}

impl<F> Pages<F>
where
    F: FnMut(Value) -> Result<Value, Error>,
{
    fn first(&mut self) -> Result<Value, Error> {
        if let Some(error) = self.refused.take() {
            return Err(error);
        }
        if self
            .asked
            .get(BEFORE)
            .is_some_and(|before| !before.is_null())
        {
            return Err(not_a_list());
        }
        if self.asked.get(LIMIT).is_none_or(Value::is_null) {
            self.asked
                .insert(LIMIT.to_string(), Value::from(constants::PAGE_LIMIT));
        }
        self.offset = self.asked.get(OFFSET).and_then(Value::as_u64).unwrap_or(0);
        let saved = LISTING.with(|listing| listing.replace(Some(None)));
        let page = (self.list)(Value::Object(self.asked.clone()));
        let found = LISTING.with(|listing| listing.replace(saved));
        let page = page?;
        let Some(Some(fields)) = found else {
            return Err(not_a_list());
        };
        self.fields = Some(fields);
        Ok(page)
    }

    fn fetch(&mut self) -> Result<(), Error> {
        let page = match self.fields {
            Some(_) => (self.list)(Value::Object(self.asked.clone()))?,
            None => self.first()?,
        };
        let found = match page.get(ITEMS) {
            Some(Value::Array(items)) => items.clone(),
            _ => Vec::new(),
        };
        self.follow(&page, &found);
        self.items = found.into_iter();
        Ok(())
    }

    fn follow(&mut self, page: &Value, found: &[Value]) {
        let fields = self.fields.unwrap_or_default();
        let last = found
            .last()
            .and_then(|item| item.get(ID))
            .and_then(Value::as_str);
        if found.is_empty() {
            self.done = true;
        } else if fields.contains(&CURSOR) {
            match page
                .get(FOLLOWING)
                .and_then(Value::as_str)
                .filter(|next| !next.is_empty())
            {
                Some(next) => {
                    self.asked.insert(CURSOR.to_string(), Value::from(next));
                }
                None => self.done = true,
            }
        } else if page.get(MORE) == Some(&Value::Bool(false)) {
            self.done = true;
        } else if let Some(last) = last.filter(|_| fields.contains(&AFTER)) {
            self.asked.insert(AFTER.to_string(), Value::from(last));
            self.asked.remove(OFFSET);
        } else if fields.contains(&OFFSET) {
            self.offset += found.len() as u64;
            self.asked
                .insert(OFFSET.to_string(), Value::from(self.offset));
        } else {
            self.done = true;
        }
    }
}

impl<F> Iterator for Pages<F>
where
    F: FnMut(Value) -> Result<Value, Error>,
{
    type Item = Result<Value, Error>;

    fn next(&mut self) -> Option<Self::Item> {
        loop {
            if let Some(item) = self.items.next() {
                return Some(Ok(item));
            }
            if self.done {
                return None;
            }
            if let Err(error) = self.fetch() {
                self.done = true;
                return Some(Err(error));
            }
        }
    }
}

impl<F> fmt::Debug for Pages<F> {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.debug_struct("Pages")
            .field("asked", &self.asked)
            .field("done", &self.done)
            .finish()
    }
}
