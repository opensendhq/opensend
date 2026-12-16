use std::fmt;

type Cause = Box<dyn std::error::Error + Send + Sync + 'static>;

pub struct Error {
    message: String,
    code: String,
    status: Option<u16>,
    kind: Option<String>,
    request_id: Option<String>,
    retry_after: Option<u64>,
    source: Option<Cause>,
}

impl Error {
    pub fn new(message: impl Into<String>, code: impl Into<String>) -> Self {
        Self {
            message: message.into(),
            code: code.into(),
            status: None,
            kind: None,
            request_id: None,
            retry_after: None,
            source: None,
        }
    }

    pub(crate) fn caused(mut self, source: impl Into<Cause>) -> Self {
        self.source = Some(source.into());
        self
    }

    pub(crate) fn answered(
        mut self,
        status: u16,
        kind: Option<String>,
        request_id: Option<String>,
    ) -> Self {
        self.status = Some(status);
        self.kind = kind;
        self.request_id = request_id;
        self
    }

    pub(crate) fn waiting(mut self, retry_after: Option<u64>) -> Self {
        self.retry_after = retry_after;
        self
    }

    pub fn message(&self) -> &str {
        &self.message
    }

    pub fn code(&self) -> &str {
        &self.code
    }

    pub fn status(&self) -> Option<u16> {
        self.status
    }

    pub fn error_type(&self) -> Option<&str> {
        self.kind.as_deref()
    }

    pub fn request_id(&self) -> Option<&str> {
        self.request_id.as_deref()
    }

    pub fn retry_after(&self) -> Option<u64> {
        self.retry_after
    }
}

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str(&self.message)
    }
}

impl fmt::Debug for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.debug_struct("Error")
            .field("code", &self.code)
            .field("message", &self.message)
            .field("status", &self.status)
            .field("type", &self.kind)
            .field("request_id", &self.request_id)
            .field("retry_after", &self.retry_after)
            .finish()
    }
}

impl std::error::Error for Error {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        self.source
            .as_deref()
            .map(|cause| cause as &(dyn std::error::Error + 'static))
    }
}
