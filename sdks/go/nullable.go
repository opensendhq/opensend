package opensend

import (
	"bytes"
	"encoding/json"
)

const nullText = "null"

type Nullable[T any] struct {
	value T
	valid bool
	set   bool
}

func NewNullable[T any](value T) Nullable[T] {
	return Nullable[T]{value: value, valid: true, set: true}
}

func Null[T any]() Nullable[T] {
	return Nullable[T]{set: true}
}

func (n Nullable[T]) Get() (T, bool) {
	return n.value, n.valid
}

func (n Nullable[T]) IsNull() bool {
	return n.set && !n.valid
}

func (n Nullable[T]) IsZero() bool {
	return !n.set
}

func (n Nullable[T]) MarshalJSON() ([]byte, error) {
	if !n.valid {
		return []byte(nullText), nil
	}
	return encoded(n.value)
}

func (n *Nullable[T]) UnmarshalJSON(data []byte) error {
	var zero T
	n.value, n.valid, n.set = zero, false, true
	if string(bytes.TrimSpace(data)) == nullText {
		return nil
	}
	if err := json.Unmarshal(data, &n.value); err != nil {
		return err
	}
	n.valid = true
	return nil
}

func String(value string) *string {
	return &value
}

func Int(value int64) *int64 {
	return &value
}

func Float(value float64) *float64 {
	return &value
}

func Bool(value bool) *bool {
	return &value
}

func encoded(value any) ([]byte, error) {
	var buffer bytes.Buffer
	encoder := json.NewEncoder(&buffer)
	encoder.SetEscapeHTML(false)
	if err := encoder.Encode(value); err != nil {
		return nil, err
	}
	return bytes.TrimSuffix(buffer.Bytes(), []byte("\n")), nil
}
