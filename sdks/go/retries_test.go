package opensend

import (
	"context"
	"net/http"
	"testing"
	"time"
)

const busyBody = `{"error":{"code":"busy","message":"Busy."}}`

func busy(status int, retryAfter string) reply {
	headers := map[string]string{"Content-Type": "application/json"}
	if retryAfter != "" {
		headers["Retry-After"] = retryAfter
	}
	return reply{status: status, body: busyBody, headers: headers}
}

func methodsOf(seen []seenRequest) []string {
	methods := make([]string, 0, len(seen))
	for _, request := range seen {
		methods = append(methods, request.method)
	}
	return methods
}

func TestSendsACallOnceUnlessAsked(t *testing.T) {
	server := newRecorder(t, busy(http.StatusServiceUnavailable, "0"))
	_, err := clientFor(t, WithBaseURL(server.url)).Domains.List(context.Background(), nil)
	if failureOf(t, err).Status != http.StatusServiceUnavailable || len(server.requests()) != 1 {
		t.Fatalf("a refused call was sent %d times: %v", len(server.requests()), err)
	}
}

func TestTriesARefusalForGoingTooFastAgainAfterTheWaitItNames(t *testing.T) {
	list := reply{body: `{"object":"list","data":[],"total":0,"hasMore":false}`}
	server := newRecorder(t, busy(http.StatusTooManyRequests, "0"), busy(http.StatusTooManyRequests, "0"), list)
	answer, err := clientFor(t, WithBaseURL(server.url), WithMaxRetries(2)).Domains.List(context.Background(), nil)
	if err != nil || answer.Object != "list" {
		t.Fatalf("the third try gave %v, %v", answer, err)
	}
	if got := methodsOf(server.requests()); len(got) != 3 || got[2] != http.MethodGet {
		t.Fatalf("the calls were %v", got)
	}
}

func TestGivesUpAfterTheLastTryWithTheWaitTheAPINamed(t *testing.T) {
	server := newRecorder(t, busy(429, "0"), busy(429, "0"), busy(429, "0"))
	_, err := clientFor(t, WithBaseURL(server.url), WithMaxRetries(2)).Domains.List(context.Background(), nil)
	failed := failureOf(t, err)
	if failed.Status != 429 || failed.RetryAfter == nil || *failed.RetryAfter != 0 || len(server.requests()) != 3 {
		t.Fatalf("the last try gave %+v after %d calls", failed, len(server.requests()))
	}
}

func TestNeverTriesAWriteAgainAfterAServerErrorWithoutAnIdempotencyKey(t *testing.T) {
	server := newRecorder(t, busy(http.StatusInternalServerError, "0"))
	client := clientFor(t, WithBaseURL(server.url), WithMaxRetries(3))
	_, err := client.Domains.Create(context.Background(), &DomainsCreateInput{Name: "mail.example.com"})
	if failureOf(t, err).Status != http.StatusInternalServerError || len(server.requests()) != 1 {
		t.Fatalf("a write was sent %d times", len(server.requests()))
	}
}

func TestTriesAWriteWithAnIdempotencyKeyAgain(t *testing.T) {
	server := newRecorder(t, busy(http.StatusBadGateway, "0"), reply{body: `{"object":"email","id":"em_1"}`})
	client := clientFor(t, WithBaseURL(server.url), WithMaxRetries(1))
	input := &EmailsSendInput{To: "b@example.com", IdempotencyKey: String("order-1")}
	if _, err := client.Emails.Send(context.Background(), input); err != nil {
		t.Fatal(err)
	}
	if got := methodsOf(server.requests()); len(got) != 2 || got[0] != http.MethodPost || got[1] != http.MethodPost {
		t.Fatalf("the calls were %v", got)
	}
}

func TestStopsTheWaitWhenTheContextEnds(t *testing.T) {
	server := newRecorder(t, busy(429, "60"))
	client := clientFor(t, WithBaseURL(server.url), WithMaxRetries(1))
	ctx, cancel := context.WithCancel(context.Background())
	time.AfterFunc(20*time.Millisecond, cancel)
	started := time.Now()
	_, err := client.Domains.List(ctx, nil)
	if codeOf(err) != codeAborted || time.Since(started) > 5*time.Second || len(server.requests()) != 1 {
		t.Fatalf("the wait ended with %v after %s", err, time.Since(started))
	}
}

func TestReadsRetryAfterAsSecondsOrAsADate(t *testing.T) {
	later := time.Now().Add(time.Hour).UTC().Format(http.TimeFormat)
	server := newRecorder(t, busy(429, later), busy(503, "Wed, 21 Oct 2015 07:28:00 GMT"), busy(500, ""))
	client := clientFor(t, WithBaseURL(server.url))
	_, err := client.Domains.List(context.Background(), nil)
	if wait := failureOf(t, err).RetryAfter; wait == nil || *wait < 3500 || *wait > 3600 {
		t.Fatalf("a date an hour away gave %v", wait)
	}
	_, err = client.Domains.List(context.Background(), nil)
	if wait := failureOf(t, err).RetryAfter; wait == nil || *wait != 0 {
		t.Fatalf("a date gone by gave %v", wait)
	}
	_, err = client.Domains.List(context.Background(), nil)
	if wait := failureOf(t, err).RetryAfter; wait != nil {
		t.Fatalf("no header gave %v", *wait)
	}
}

func TestRefusesANumberOfTriesOutsideZeroToTen(t *testing.T) {
	for _, count := range []int{-1, 11} {
		if _, err := NewClient(WithAPIKey(testKey), WithMaxRetries(count)); codeOf(err) != codeInvalidOption {
			t.Fatalf("%d tries gave %v", count, err)
		}
	}
	for _, count := range []int{0, 10} {
		if got := clientFor(t, WithMaxRetries(count)).MaxRetries(); got != count {
			t.Fatalf("%d tries became %d", count, got)
		}
	}
	if got := clientFor(t).MaxRetries(); got != 0 {
		t.Fatalf("a client tries %d times again by itself", got)
	}
}
