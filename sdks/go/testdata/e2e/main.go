package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"regexp"
	"sort"
	"strings"
	"time"

	"github.com/opensendhq/opensend-go"
)

const worldWait = 120 * time.Second

type example func(context.Context, *opensend.Client) (any, error)

var examples = map[string]example{}

type planMethod struct {
	Name     string          `json:"name"`
	Resource string          `json:"resource"`
	Method   string          `json:"method"`
	IDFirst  bool            `json:"idFirst"`
	Sample   json.RawMessage `json:"sample"`
	Expected json.RawMessage `json:"expected"`
	Example  *string         `json:"example"`
}

type planSnippet struct {
	Name  string   `json:"name"`
	Lines []string `json:"lines"`
}

type planDelivery struct {
	Body      string  `json:"body"`
	Secret    string  `json:"secret"`
	Printed   string  `json:"printed"`
	PrintedAt float64 `json:"printedAt"`
	Fresh     string  `json:"fresh"`
}

type plan struct {
	Control  string        `json:"control"`
	KeyEnv   string        `json:"keyEnv"`
	URLEnv   string        `json:"urlEnv"`
	Methods  []planMethod  `json:"methods"`
	Snippets []planSnippet `json:"snippets"`
	Delivery planDelivery  `json:"delivery"`
}

type summary struct {
	Methods  int      `json:"methods"`
	Examples int      `json:"examples"`
	Snippets int      `json:"snippets"`
	Webhooks int      `json:"webhooks"`
	Failures []string `json:"failures"`
}

type worldAnswer struct {
	Key string `json:"key"`
}

type runner struct {
	plan    plan
	base    string
	summary summary
}

func main() {
	run := runner{base: os.Getenv("SDK_E2E_URL"), summary: summary{Failures: []string{}}}
	if err := json.NewDecoder(os.Stdin).Decode(&run.plan); err != nil || len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "give the plan on standard input and the folder of the snippets:", err)
		os.Exit(2)
	}
	run.methods()
	run.examples()
	run.snippets(os.Args[1])
	run.deliveries()
	text, _ := json.Marshal(run.summary)
	fmt.Println(string(text))
	if len(run.summary.Failures) > 0 {
		os.Exit(1)
	}
}

func (r *runner) fail(format string, values ...any) {
	r.summary.Failures = append(r.summary.Failures, fmt.Sprintf(format, values...))
}

func (r *runner) world(method *string) (string, error) {
	body, err := json.Marshal(map[string]any{"method": method})
	if err != nil {
		return "", err
	}
	answer, err := (&http.Client{Timeout: worldWait}).Post(r.base+r.plan.Control, "application/json", bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	defer answer.Body.Close()
	var made worldAnswer
	if err := json.NewDecoder(answer.Body).Decode(&made); err != nil {
		return "", err
	}
	return made.Key, nil
}

func (r *runner) client(name string) (*opensend.Client, error) {
	key, err := r.world(&name)
	if err != nil {
		return nil, err
	}
	return opensend.NewClient(opensend.WithAPIKey(key), opensend.WithBaseURL(r.base))
}

func (r *runner) methods() {
	for _, method := range r.plan.Methods {
		client, err := r.client(method.Name)
		if err != nil {
			r.fail("%s: %v", method.Name, err)
			continue
		}
		answer, err := r.called(client, method)
		if err != nil {
			r.fail("%s: %v", method.Name, err)
			continue
		}
		if r.checked(method.Name, answer, method.Expected) {
			r.summary.Methods++
		}
	}
}

func (r *runner) called(client *opensend.Client, method planMethod) (any, error) {
	resource := reflect.ValueOf(client).Elem().FieldByName(method.Resource)
	if !resource.IsValid() {
		return nil, fmt.Errorf("the client has no resource %s", method.Resource)
	}
	call := resource.MethodByName(method.Method)
	if !call.IsValid() {
		return nil, fmt.Errorf("%s has no call %s", method.Resource, method.Method)
	}
	sample := map[string]json.RawMessage{}
	if err := json.Unmarshal(method.Sample, &sample); err != nil {
		return nil, err
	}
	args := []reflect.Value{reflect.ValueOf(context.Background())}
	if method.IDFirst {
		var id string
		if err := json.Unmarshal(sample["id"], &id); err != nil {
			return nil, fmt.Errorf("the sample has no text id: %v", err)
		}
		delete(sample, "id")
		args = append(args, reflect.ValueOf(id))
	}
	signature := call.Type()
	if signature.NumIn() > len(args) {
		input, err := r.input(method.Name, signature.In(len(args)), sample)
		if err != nil {
			return nil, err
		}
		args = append(args, input)
	} else if len(sample) > 0 {
		return nil, fmt.Errorf("the call takes no input, and the sample gives %v", sample)
	}
	results := call.Call(args)
	if failed, _ := results[1].Interface().(error); failed != nil {
		return nil, failed
	}
	return results[0].Interface(), nil
}

func (r *runner) input(name string, kind reflect.Type, sample map[string]json.RawMessage) (reflect.Value, error) {
	given, err := json.Marshal(sample)
	if err != nil {
		return reflect.Value{}, err
	}
	target := kind
	if kind.Kind() == reflect.Pointer {
		target = kind.Elem()
	}
	input := reflect.New(target)
	decoder := json.NewDecoder(bytes.NewReader(given))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(input.Interface()); err != nil {
		return reflect.Value{}, fmt.Errorf("the sample does not fit %s: %v", target, err)
	}
	again, err := json.Marshal(input.Interface())
	if err != nil {
		return reflect.Value{}, err
	}
	if found := difference(decoded(again), decoded(given), ""); found != "" {
		r.fail("the input of %s re-encodes otherwise: %s", name, found)
	}
	if kind.Kind() == reflect.Pointer {
		return input, nil
	}
	return input.Elem(), nil
}

func (r *runner) checked(name string, answer any, expected json.RawMessage) bool {
	text, err := json.Marshal(answer)
	if err != nil {
		r.fail("%s: the answer does not encode: %v", name, err)
		return false
	}
	if found := difference(decoded(text), decoded(expected), ""); found != "" {
		r.fail("%s: %s", name, found)
		return false
	}
	return true
}

func (r *runner) examples() {
	for _, method := range r.plan.Methods {
		if method.Example == nil {
			continue
		}
		name := "the example of " + method.Name
		run, ok := examples[method.Name]
		if !ok {
			r.fail("%s was not compiled", name)
			continue
		}
		client, err := r.client(method.Name)
		if err != nil {
			r.fail("%s: %v", name, err)
			continue
		}
		answer, err := run(context.Background(), client)
		if err != nil {
			r.fail("%s: %v", name, err)
			continue
		}
		if r.checked(name, answer, method.Expected) {
			r.summary.Examples++
		}
	}
}

func (r *runner) snippets(folder string) {
	delivery := r.plan.Delivery
	for _, snippet := range r.plan.Snippets {
		key, err := r.world(nil)
		if err != nil {
			r.fail("%s: %v", snippet.Name, err)
			continue
		}
		command := exec.Command(filepath.Join(folder, snippet.Name))
		command.Env = append(
			os.Environ(),
			r.plan.KeyEnv+"="+key,
			r.plan.URLEnv+"="+r.base,
			"WEBHOOK_SECRET="+delivery.Secret,
			"DELIVERY_BODY="+delivery.Body,
			"DELIVERY_SIGNATURE="+delivery.Fresh,
		)
		var problems bytes.Buffer
		command.Stderr = &problems
		printed, err := command.Output()
		if err != nil {
			r.fail("%s: %v %s", snippet.Name, err, strings.TrimSpace(problems.String()))
			continue
		}
		lines := strings.Split(strings.TrimRight(string(printed), "\n"), "\n")
		if strings.TrimSpace(string(printed)) == "" {
			lines = nil
		}
		alike := len(lines) == len(snippet.Lines)
		for index := 0; alike && index < len(lines); index++ {
			alike = regexp.MustCompile(`^(?:` + snippet.Lines[index] + `)$`).MatchString(lines[index])
		}
		if !alike {
			r.fail("%s printed %q, not lines like %q", snippet.Name, lines, snippet.Lines)
		}
		r.summary.Snippets++
	}
}

func (r *runner) deliveries() {
	delivery := r.plan.Delivery
	var event map[string]any
	_ = json.Unmarshal([]byte(delivery.Body), &event)
	for _, signature := range []string{delivery.Printed, delivery.Fresh} {
		var options []opensend.WebhookOption
		if signature == delivery.Printed {
			options = append(options, opensend.WithNow(time.Unix(int64(delivery.PrintedAt), 0)))
		}
		verified, err := opensend.VerifyWebhook([]byte(delivery.Body), signature, delivery.Secret, options...)
		if err != nil {
			r.fail("the delivery %s: %v", signature, err)
			continue
		}
		if verified.ID != event["id"] {
			r.fail("the delivery %s gave the event %s", signature, verified.ID)
			continue
		}
		r.summary.Webhooks++
	}
	_, err := opensend.VerifyWebhook([]byte(delivery.Body+" "), delivery.Fresh, delivery.Secret)
	var failed *opensend.Error
	if !errors.As(err, &failed) || failed.Code != "invalid_signature" {
		r.fail("a changed delivery was answered with %v", err)
	}
	if opensend.SignatureHeader != strings.ToLower(opensend.SignatureHeader) {
		r.fail("the signature header %s is not lower case", opensend.SignatureHeader)
	}
}

func decoded(text []byte) any {
	var value any
	if err := json.Unmarshal(text, &value); err != nil {
		return err.Error()
	}
	return value
}

func difference(got, wanted any, path string) string {
	switch wantedValue := wanted.(type) {
	case map[string]any:
		gotValue, ok := got.(map[string]any)
		if !ok {
			break
		}
		keys := map[string]bool{}
		for key := range gotValue {
			keys[key] = true
		}
		for key := range wantedValue {
			keys[key] = true
		}
		names := make([]string, 0, len(keys))
		for key := range keys {
			names = append(names, key)
		}
		sort.Strings(names)
		for _, key := range names {
			one, inGot := gotValue[key]
			other, inWanted := wantedValue[key]
			if !inGot {
				return path + "." + key + " is missing"
			}
			if !inWanted {
				return path + "." + key + " was not expected"
			}
			if found := difference(one, other, path+"."+key); found != "" {
				return found
			}
		}
		return ""
	case []any:
		gotValue, ok := got.([]any)
		if !ok {
			break
		}
		if len(gotValue) != len(wantedValue) {
			return fmt.Sprintf("%s holds %d items, not %d", path, len(gotValue), len(wantedValue))
		}
		for index := range gotValue {
			if found := difference(gotValue[index], wantedValue[index], fmt.Sprintf("%s[%d]", path, index)); found != "" {
				return found
			}
		}
		return ""
	}
	if reflect.DeepEqual(got, wanted) {
		return ""
	}
	if path == "" {
		path = "the answer"
	}
	return fmt.Sprintf("%s is %#v, not %#v", path, got, wanted)
}
