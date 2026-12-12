package opensend

import (
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"
)

const testKey = "os_test_key"

type seenRequest struct {
	method  string
	target  string
	headers http.Header
	body    []byte
}

func (s seenRequest) json(t *testing.T) map[string]any {
	t.Helper()
	var decoded map[string]any
	if err := json.Unmarshal(s.body, &decoded); err != nil {
		t.Fatalf("the body %q is not a JSON object: %v", s.body, err)
	}
	return decoded
}

type reply struct {
	status  int
	body    string
	headers map[string]string
	delay   time.Duration
}

type recorder struct {
	url     string
	mutex   sync.Mutex
	seen    []seenRequest
	replies []reply
}

func newRecorder(t *testing.T, replies ...reply) *recorder {
	t.Helper()
	answers := &recorder{replies: replies}
	server := httptest.NewServer(http.HandlerFunc(answers.answer))
	t.Cleanup(server.Close)
	answers.url = server.URL
	return answers
}

func (r *recorder) answer(writer http.ResponseWriter, request *http.Request) {
	body, _ := io.ReadAll(request.Body)
	r.mutex.Lock()
	r.seen = append(r.seen, seenRequest{request.Method, request.RequestURI, request.Header.Clone(), body})
	answer := reply{body: "{}"}
	if len(r.replies) > 0 {
		answer, r.replies = r.replies[0], r.replies[1:]
	}
	r.mutex.Unlock()
	if answer.delay > 0 {
		select {
		case <-time.After(answer.delay):
		case <-request.Context().Done():
			return
		}
	}
	for name, value := range answer.headers {
		writer.Header().Set(name, value)
	}
	status := answer.status
	if status == 0 {
		status = http.StatusOK
	}
	writer.WriteHeader(status)
	_, _ = io.WriteString(writer, answer.body)
}

func (r *recorder) requests() []seenRequest {
	r.mutex.Lock()
	defer r.mutex.Unlock()
	return append([]seenRequest(nil), r.seen...)
}

func clientFor(t *testing.T, options ...Option) *Client {
	t.Helper()
	client, err := NewClient(append([]Option{WithAPIKey(testKey)}, options...)...)
	if err != nil {
		t.Fatalf("the client was refused: %v", err)
	}
	return client
}

func failureOf(t *testing.T, err error) *Error {
	t.Helper()
	var failed *Error
	if !errors.As(err, &failed) {
		t.Fatalf("expected an *Error, got %v", err)
	}
	return failed
}

func codeOf(err error) string {
	var failed *Error
	if errors.As(err, &failed) {
		return failed.Code
	}
	if err != nil {
		return "not an *Error: " + err.Error()
	}
	return ""
}

func closedAddress(t *testing.T) string {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("no port: %v", err)
	}
	address := "http://" + listener.Addr().String()
	_ = listener.Close()
	return address
}
