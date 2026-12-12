package opensend

import (
	"encoding/json"
	"testing"
)

type nullableProbe struct {
	Text  Nullable[string]         `json:"text,omitzero"`
	Count Nullable[int64]          `json:"count,omitzero"`
	List  Nullable[[]string]       `json:"list,omitzero"`
	Any   Nullable[any]            `json:"any,omitzero"`
	Shape Nullable[nullableShape]  `json:"shape,omitzero"`
	Plain *string                  `json:"plain,omitzero"`
	Map   map[string]any           `json:"map,omitzero"`
	Free  Nullable[map[string]any] `json:"free,omitzero"`
}

type nullableShape struct {
	Name string `json:"name"`
}

func TestNullableTellsAbsentFromNullFromAValueBothWays(t *testing.T) {
	for _, text := range []string{
		`{}`,
		`{"text":null,"count":null,"list":null,"any":null,"shape":null,"free":null}`,
		`{"text":"","count":0,"list":[],"any":false,"shape":{"name":"<a&b>"},"plain":"","map":{},"free":{}}`,
		`{"text":"x","count":7,"list":["a"],"any":{"k":[1,"2"]},"shape":{"name":"n"},"free":{"a":null}}`,
	} {
		var probe nullableProbe
		if err := json.Unmarshal([]byte(text), &probe); err != nil {
			t.Fatalf("%s did not decode: %v", text, err)
		}
		again, err := json.Marshal(probe)
		if err != nil {
			t.Fatal(err)
		}
		var wanted, got any
		_ = json.Unmarshal([]byte(text), &wanted)
		_ = json.Unmarshal(again, &got)
		if string(mustJSON(t, wanted)) != string(mustJSON(t, got)) {
			t.Fatalf("%s came back as %s", text, again)
		}
	}
}

func TestNullableSaysWhichOfTheThreeItHolds(t *testing.T) {
	var absent Nullable[string]
	if !absent.IsZero() || absent.IsNull() {
		t.Fatalf("an absent value says otherwise")
	}
	null := Null[string]()
	if null.IsZero() || !null.IsNull() {
		t.Fatalf("a null says otherwise")
	}
	if _, ok := null.Get(); ok {
		t.Fatalf("a null holds a value")
	}
	value := NewNullable("x")
	if got, ok := value.Get(); !ok || got != "x" || value.IsNull() || value.IsZero() {
		t.Fatalf("a value says otherwise")
	}
	text, err := encoded(nullableProbe{Text: NewNullable("<p>"), Count: Null[int64]()})
	if err != nil || string(text) != `{"text":"<p>","count":null}` {
		t.Fatalf("the values were written as %s, %v", text, err)
	}
}

func TestThePointerHelpersPointToTheirValue(t *testing.T) {
	if *String("a") != "a" || *Int(3) != 3 || *Float(1.5) != 1.5 || !*Bool(true) {
		t.Fatalf("a helper lost its value")
	}
}

func mustJSON(t *testing.T, value any) []byte {
	t.Helper()
	text, err := json.Marshal(value)
	if err != nil {
		t.Fatal(err)
	}
	return text
}
