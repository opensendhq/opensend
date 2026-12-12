package opensend

type Error struct {
	Message   string
	Code      string
	Type      string
	Status    int
	RequestID string
	Cause     error
}

func (e *Error) Error() string {
	return e.Message
}

func (e *Error) Unwrap() error {
	return e.Cause
}

func invalid(message string) *Error {
	return &Error{Message: message, Code: codeInvalidOption}
}
