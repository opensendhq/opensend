package opensend

import (
	"bufio"
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"reflect"
	"regexp"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

type queryProbe struct {
	Limit int            `json:"limit"`
	Q     string         `json:"q"`
	Tags  []string       `json:"tags"`
	Skip  *string        `json:"skip"`
	Deep  map[string]int `json:"deep"`
	On    bool           `json:"on"`
	Ratio float64        `json:"ratio"`
}

type countingTransport struct {
	count atomic.Int32
}

func (c *countingTransport) RoundTrip(request *http.Request) (*http.Response, error) {
	c.count.Add(1)
	return http.DefaultTransport.RoundTrip(request)
}

func TestReadsTheKeyAndTheAddressFromTheEnvironment(t *testing.T) {
	server := newRecorder(t, reply{body: `{"object":"account","kind":"key"}`})
	t.Setenv(apiKeyEnv, "os_from_env")
	t.Setenv(baseURLEnv, server.url+"/")
	client, err := NewClient()
	if err != nil {
		t.Fatal(err)
	}
	if client.BaseURL() != server.url {
		t.Fatalf("the address is %q, not %q", client.BaseURL(), server.url)
	}
	account, err := client.Account.Get(context.Background())
	if err != nil || account.Kind != "key" {
		t.Fatalf("the account is %+v, %v", account, err)
	}
	if got := server.requests()[0].headers.Get("Authorization"); got != "Bearer os_from_env" {
		t.Fatalf("the key went as %q", got)
	}
}

func TestCallsTheCloudWhenNoAddressIsGiven(t *testing.T) {
	t.Setenv(baseURLEnv, "")
	if got := clientFor(t).BaseURL(); got != defaultBaseURL {
		t.Fatalf("the address is %q", got)
	}
	t.Setenv(baseURLEnv, "https://env.example.com")
	if got := clientFor(t, WithBaseURL("")).BaseURL(); got != defaultBaseURL {
		t.Fatalf("an empty address given is %q", got)
	}
}

func TestWhatIsPassedWinsOverTheEnvironment(t *testing.T) {
	t.Setenv(apiKeyEnv, "os_env")
	t.Setenv(baseURLEnv, "https://env.example.com")
	client := clientFor(t, WithBaseURL("https://mail.example.com"))
	if client.BaseURL() != "https://mail.example.com" {
		t.Fatalf("the address is %q", client.BaseURL())
	}
	_, err := NewClient(WithAPIKey("  "))
	if codeOf(err) != codeMissingKey {
		t.Fatalf("an empty key given was taken: %v", err)
	}
}

func TestRefusesAMissingKey(t *testing.T) {
	t.Setenv(apiKeyEnv, "")
	_, err := NewClient()
	failed := failureOf(t, err)
	if failed.Code != codeMissingKey || !strings.Contains(failed.Message, apiKeyEnv) {
		t.Fatalf("the error is %+v", failed)
	}
}

func TestRefusesAKeyAHeaderCannotCarryAndNeverRepeatsIt(t *testing.T) {
	for _, key := range []string{"os_live_first\nos_live_second", "os_live_key​", "os live key", "os_live_kéy"} {
		_, err := NewClient(WithAPIKey(key))
		failed := failureOf(t, err)
		if failed.Code != codeInvalidOption || strings.Contains(failed.Message, "os_live") || failed.Cause != nil {
			t.Fatalf("the key %q gave %+v", key, failed)
		}
	}
}

func TestRefusesAnAddressThatIsNotHTTPSUnlessItIsThisComputer(t *testing.T) {
	for _, address := range []string{
		"api.example.com",
		"http://api.example.com",
		"ftp://api.example.com",
		"https://",
		"https://exa mple.com",
		"https://example.com:99999",
		"https://example.com:0",
		"http://localhost.example.com",
		"https://example.com/\x00",
	} {
		if _, err := NewClient(WithAPIKey(testKey), WithBaseURL(address)); codeOf(err) != codeInvalidOption {
			t.Fatalf("the address %q gave %v", address, err)
		}
	}
	for _, address := range []string{
		"http://localhost:2222",
		"http://LOCALHOST:1111",
		"http://127.0.0.1",
		"http://[::1]:8080",
		"https://mail.example.com",
		"HTTPS://Mail.Example.com/api",
	} {
		if _, err := NewClient(WithAPIKey(testKey), WithBaseURL(address)); err != nil {
			t.Fatalf("the address %q was refused: %v", address, err)
		}
	}
	if got := clientFor(t, WithBaseURL("https://mail.example.com//")).BaseURL(); got != "https://mail.example.com" {
		t.Fatalf("the trailing slashes stayed: %q", got)
	}
}

func TestRefusesATimeoutThatIsNotAboveZeroOrIsTooLong(t *testing.T) {
	for _, timeout := range []time.Duration{0, -time.Second, maxTimeout + time.Nanosecond} {
		if _, err := NewClient(WithAPIKey(testKey), WithTimeout(timeout)); codeOf(err) != codeInvalidOption {
			t.Fatalf("the timeout %v gave %v", timeout, err)
		}
	}
	for _, timeout := range []time.Duration{500 * time.Millisecond, 30 * time.Second, maxTimeout} {
		if got := clientFor(t, WithTimeout(timeout)).Timeout(); got != timeout {
			t.Fatalf("the timeout %v became %v", timeout, got)
		}
	}
	if got := clientFor(t).Timeout(); got != defaultTimeout {
		t.Fatalf("the default timeout is %v", got)
	}
}

func TestNeverShowsTheKey(t *testing.T) {
	client, err := NewClient(WithAPIKey("os_secret_value"), WithBaseURL("https://mail.example.com"))
	if err != nil {
		t.Fatal(err)
	}
	shown := fmt.Sprintf("%v %+v %#v %s %v %+v", client, client, client, client, client.Emails, *client)
	if strings.Contains(shown, "os_secret_value") || !strings.Contains(shown, "https://mail.example.com") {
		t.Fatalf("printing the client showed %s", shown)
	}
}

func TestSendsACallAsOneRequest(t *testing.T) {
	server := newRecorder(t, reply{body: `{"object":"email","id":"em_1"}`})
	email, err := clientFor(t, WithBaseURL(server.url)).Emails.Send(context.Background(), &EmailsSendInput{
		From:           String("Acme <a@example.com>"),
		To:             "b@example.com",
		Subject:        String("Café"),
		HTML:           String("<p>Hi & bye</p>"),
		IdempotencyKey: String("order-1042"),
	})
	if err != nil || email.ID != "em_1" || email.Object != "email" {
		t.Fatalf("the answer is %+v, %v", email, err)
	}
	seen := server.requests()
	if len(seen) != 1 || seen[0].method != http.MethodPost || seen[0].target != "/v1/emails" {
		t.Fatalf("the requests were %+v", seen)
	}
	wanted := map[string]any{
		"from":           "Acme <a@example.com>",
		"to":             "b@example.com",
		"subject":        "Café",
		"html":           "<p>Hi & bye</p>",
		"idempotencyKey": "order-1042",
	}
	if body := seen[0].json(t); !reflect.DeepEqual(body, wanted) {
		t.Fatalf("the body was %v", body)
	}
	if !bytes.Contains(seen[0].body, []byte("Café")) || !bytes.Contains(seen[0].body, []byte("<p>Hi & bye</p>")) {
		t.Fatalf("the body escaped its text: %s", seen[0].body)
	}
	headers := seen[0].headers
	agent := regexp.MustCompile("^" + regexp.QuoteMeta(packageName) + `-go/\d+\.\d+\.\d+$`)
	if headers.Get("Authorization") != "Bearer "+testKey ||
		headers.Get("Accept") != jsonType ||
		headers.Get("Content-Type") != jsonType ||
		headers.Get("User-Agent") != userAgent ||
		!agent.MatchString(userAgent) {
		t.Fatalf("the headers were %v", headers)
	}
}

func TestReadsByIDWithNoQueryAndNoBody(t *testing.T) {
	server := newRecorder(t, reply{body: `{"id":"em_1"}`})
	if _, err := clientFor(t, WithBaseURL(server.url)).Emails.Get(context.Background(), "em_1"); err != nil {
		t.Fatal(err)
	}
	seen := server.requests()[0]
	if seen.method != http.MethodGet || seen.target != "/v1/emails/em_1" || len(seen.body) != 0 {
		t.Fatalf("the request was %+v", seen)
	}
	if seen.headers.Get("Content-Type") != "" {
		t.Fatalf("a read carried a content type")
	}
}

func TestFillsEveryPathParameterAndEncodesIt(t *testing.T) {
	server := newRecorder(t)
	client := clientFor(t, WithBaseURL(server.url))
	ctx := context.Background()
	if _, err := client.Audiences.Leave(ctx, "aud 1", &AudiencesLeaveInput{Contact: "ada@example.com"}); err != nil {
		t.Fatal(err)
	}
	if _, err := client.Runs.Get(ctx, "run_1", &RunsGetInput{AutomationID: "auto/1"}); err != nil {
		t.Fatal(err)
	}
	seen := server.requests()
	if seen[0].method != http.MethodDelete || seen[0].target != "/v1/audiences/aud%201/contacts/ada%40example.com" {
		t.Fatalf("the first request was %+v", seen[0])
	}
	if seen[1].target != "/v1/automations/auto%2F1/runs/run_1" {
		t.Fatalf("the second request went to %s", seen[1].target)
	}
}

func TestPutsTheInputOfAReadInTheQueryAsTheTypeScriptSDKDoes(t *testing.T) {
	fields, err := fieldsOf(queryProbe{
		Limit: 2,
		Q:     "a b~*",
		Tags:  []string{"x", "y"},
		Deep:  map[string]int{"a": 1},
		On:    true,
		Ratio: 2.0,
	})
	if err != nil {
		t.Fatal(err)
	}
	wanted := "?limit=2&q=a+b%7E*&tags=x&tags=y&deep=%7B%22a%22%3A1%7D&on=true&ratio=2"
	if got := queryOf(fields); got != wanted {
		t.Fatalf("the query is %s", got)
	}
}

func TestRefusesAMissingParameterAndADotSegment(t *testing.T) {
	client := clientFor(t, WithBaseURL("https://mail.example.com"))
	ctx := context.Background()
	_, err := client.Emails.Get(ctx, "")
	if failed := failureOf(t, err); failed.Code != codeMissingParameter || failed.Message != "Emails.Get needs id." {
		t.Fatalf("an empty id gave %+v", failed)
	}
	for _, id := range []string{".", ".."} {
		_, err := client.APIKeys.Remove(ctx, id)
		failed := failureOf(t, err)
		if failed.Code != codeMissingParameter || failed.Message != "APIKeys.Remove cannot take . or .. as id." {
			t.Fatalf("the id %q gave %+v", id, failed)
		}
	}
}

func TestKeepsTheCodeTypeStatusAndRequestIDTheAPIGave(t *testing.T) {
	body := `{"error":{"type":"not_found_error","code":"not_found","message":"No such email.","requestId":"req_1"}}`
	server := newRecorder(t, reply{status: http.StatusNotFound, body: body})
	_, err := clientFor(t, WithBaseURL(server.url)).Emails.Get(context.Background(), "em_0")
	failed := failureOf(t, err)
	got := []any{failed.Status, failed.Code, failed.Type, failed.RequestID, failed.Message, err.Error(), failed.Cause}
	wanted := []any{404, "not_found", "not_found_error", "req_1", "No such email.", "No such email.", error(nil)}
	if !reflect.DeepEqual(got, wanted) {
		t.Fatalf("the error is %v", got)
	}
}

func TestTurnsAnyErrorAnswerIntoItsErrorWhateverItsBody(t *testing.T) {
	for _, body := range []string{"null", "[]", `{"error":null}`, `{"error":{"code":7,"message":["x"]}}`, "oops"} {
		server := newRecorder(t, reply{status: 500, body: body, headers: map[string]string{requestIDHeader: "req_9"}})
		_, err := clientFor(t, WithBaseURL(server.url)).Emails.Get(context.Background(), "em_1")
		failed := failureOf(t, err)
		if failed.Code != codeUnexpected || failed.Status != 500 || failed.RequestID != "req_9" {
			t.Fatalf("the body %s gave %+v", body, failed)
		}
	}
}

func TestFollowsNoRedirectEvenWithAClientThatWould(t *testing.T) {
	for _, options := range [][]Option{nil, {WithHTTPClient(&http.Client{})}} {
		moved := reply{status: http.StatusFound, headers: map[string]string{"Location": "https://elsewhere.example/v1/emails"}}
		server := newRecorder(t, moved, reply{})
		_, err := clientFor(t, append(options, WithBaseURL(server.url))...).Emails.Send(
			context.Background(),
			&EmailsSendInput{To: "b@example.com"},
		)
		failed := failureOf(t, err)
		if len(server.requests()) != 1 || failed.Code != codeUnexpected || failed.Status != http.StatusFound ||
			!strings.Contains(failed.Message, "redirect") {
			t.Fatalf("the redirect gave %+v after %d requests", failed, len(server.requests()))
		}
	}
}

func TestSaysWhenAnAnswerIsNotJSON(t *testing.T) {
	server := newRecorder(t, reply{body: "<html>", headers: map[string]string{requestIDHeader: "req_2"}})
	_, err := clientFor(t, WithBaseURL(server.url)).Emails.Get(context.Background(), "em_1")
	failed := failureOf(t, err)
	if failed.Code != codeUnexpected || failed.Status != 200 || failed.RequestID != "req_2" || failed.Cause == nil {
		t.Fatalf("the answer gave %+v", failed)
	}
}

func TestTellsATimeoutFromALostNetworkAndKeepsTheCause(t *testing.T) {
	server := newRecorder(t, reply{delay: 1500 * time.Millisecond})
	_, err := clientFor(t, WithBaseURL(server.url), WithTimeout(200*time.Millisecond)).Emails.Get(context.Background(), "em_1")
	if failed := failureOf(t, err); failed.Code != codeTimeout || !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("a slow answer gave %+v", failed)
	}
	_, err = clientFor(t, WithBaseURL(closedAddress(t))).Emails.Get(context.Background(), "em_1")
	if failed := failureOf(t, err); failed.Code != codeNetwork || failed.Status != 0 || failed.Cause == nil {
		t.Fatalf("a closed port gave %+v", failed)
	}
}

func TestSaysWhenTheCallerGaveTheCallUp(t *testing.T) {
	server := newRecorder(t, reply{delay: 1500 * time.Millisecond})
	client := clientFor(t, WithBaseURL(server.url))
	canceled, cancel := context.WithCancel(context.Background())
	cancel()
	_, err := client.Emails.Get(canceled, "em_1")
	if codeOf(err) != codeAborted || !errors.Is(err, context.Canceled) {
		t.Fatalf("a canceled call gave %v", err)
	}
	short, stop := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer stop()
	_, err = client.Emails.Get(short, "em_1")
	if codeOf(err) != codeAborted || !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("a call past the caller's deadline gave %v", err)
	}
}

type droppingServer struct {
	url         string
	requests    atomic.Int32
	connections atomic.Int32
}

func newDroppingServer(t *testing.T, answered int32, perConnection int32) *droppingServer {
	t.Helper()
	return newServerThatDrops(t, func(request int32) bool { return request > answered }, perConnection)
}

func newServerThatDrops(t *testing.T, drops func(request int32) bool, perConnection int32) *droppingServer {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = listener.Close() })
	server := &droppingServer{url: "http://" + listener.Addr().String()}
	go func() {
		for {
			connection, err := listener.Accept()
			if err != nil {
				return
			}
			server.connections.Add(1)
			go func() {
				defer connection.Close()
				reader := bufio.NewReader(connection)
				for range perConnection {
					request, err := http.ReadRequest(reader)
					if err != nil {
						return
					}
					_, _ = io.Copy(io.Discard, request.Body)
					if drops(server.requests.Add(1)) {
						return
					}
					_, _ = io.WriteString(connection, "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 2\r\n\r\n{}")
				}
			}()
		}
	}()
	return server
}

func readOnce(client *Client) error {
	_, err := client.Emails.Get(context.Background(), "em_1")
	return err
}

var callsThatChange = map[string]func(*Client) error{
	"a send": func(client *Client) error {
		_, err := client.Emails.Send(context.Background(), &EmailsSendInput{From: new("a@example.com"), To: "b@example.com", Subject: new("Hi")})
		return err
	},
	"a send with a key": func(client *Client) error {
		_, err := client.Emails.Send(context.Background(), &EmailsSendInput{From: new("a@example.com"), To: "b@example.com", Subject: new("Hi"), IdempotencyKey: new("once")})
		return err
	},
	"a removal": func(client *Client) error {
		_, err := client.Webhooks.Remove(context.Background(), "wh_1")
		return err
	},
}

func TestSendsNothingTwice(t *testing.T) {
	for name, call := range callsThatChange {
		t.Run(name, func(t *testing.T) {
			server := newDroppingServer(t, 1, 100)
			client := clientFor(t, WithBaseURL(server.url))
			if _, err := client.Workspace.Get(context.Background()); err != nil {
				t.Fatal(err)
			}
			err := call(client)
			if code := codeOf(err); code != codeNetwork && code != codeUnexpected {
				t.Fatalf("a dropped connection gave %v", err)
			}
			if got := server.requests.Load(); got != 2 {
				t.Fatalf("the server saw %d requests, not 2", got)
			}
			if got := server.connections.Load(); got != 1 {
				t.Fatalf("the calls took %d connections, not 1", got)
			}
		})
	}
}

func TestAsksForAReadAgainWhenAKeptConnectionDrops(t *testing.T) {
	ways := map[string][]Option{
		"the shared connections":            nil,
		"a client of the program's own":     {WithHTTPClient(&http.Client{Transport: &http.Transport{}})},
		"the default client of the program": {WithHTTPClient(http.DefaultClient)},
	}
	for name, options := range ways {
		t.Run(name, func(t *testing.T) {
			server := newServerThatDrops(t, func(request int32) bool { return request == 2 }, 100)
			client := clientFor(t, append([]Option{WithBaseURL(server.url)}, options...)...)
			for range 2 {
				if err := readOnce(client); err != nil {
					t.Fatal(err)
				}
			}
			if requests, connections := server.requests.Load(), server.connections.Load(); requests != 3 || connections != 2 {
				t.Fatalf("the server saw %d requests on %d connections, not 3 on 2", requests, connections)
			}
		})
	}
}

func TestKeepsOneConnectionForEveryClient(t *testing.T) {
	server := newDroppingServer(t, 100, 100)
	for range 3 {
		client := clientFor(t, WithBaseURL(server.url))
		if err := readOnce(client); err != nil {
			t.Fatal(err)
		}
		for name, call := range callsThatChange {
			if err := call(client); err != nil {
				t.Fatalf("%s: %v", name, err)
			}
		}
	}
	if got := server.requests.Load(); got != 12 {
		t.Fatalf("the server saw %d requests, not 12", got)
	}
	if got := server.connections.Load(); got != 1 {
		t.Fatalf("the calls took %d connections, not 1", got)
	}
}

func TestOpensAConnectionWhenTheServerClosedTheKeptOne(t *testing.T) {
	server := newDroppingServer(t, 100, 1)
	client := clientFor(t, WithBaseURL(server.url))
	for name, call := range callsThatChange {
		if err := call(client); err != nil {
			t.Fatalf("%s: %v", name, err)
		}
		time.Sleep(20 * time.Millisecond)
	}
	if got := server.requests.Load(); got != 3 {
		t.Fatalf("the server saw %d requests, not 3", got)
	}
	if got := server.connections.Load(); got != 3 {
		t.Fatalf("the calls took %d connections, not 3", got)
	}
}

func TestUsesTheHTTPClientItIsGiven(t *testing.T) {
	server := newRecorder(t)
	transport := &countingTransport{}
	client := clientFor(t, WithBaseURL(server.url), WithHTTPClient(&http.Client{Transport: transport}))
	if _, err := client.Workspace.Get(context.Background()); err != nil {
		t.Fatal(err)
	}
	if transport.count.Load() != 1 || len(server.requests()) != 1 {
		t.Fatalf("the given client sent %d requests", transport.count.Load())
	}
}

func TestTakesANilContextAsTheBackground(t *testing.T) {
	server := newRecorder(t)
	var ctx context.Context
	if _, err := clientFor(t, WithBaseURL(server.url)).Workspace.Get(ctx); err != nil {
		t.Fatal(err)
	}
}
