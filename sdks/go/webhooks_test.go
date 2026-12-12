package opensend

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"reflect"
	"strconv"
	"strings"
	"testing"
	"time"
)

const (
	testSecret  = "whsec_a_signing_secret"
	testPayload = `{"id":"evt_1","type":"email.delivered","createdAt":"2026-11-26T10:00:00.000Z","data":{"emailId":"em_1"}}`
)

func signedAt(payload, secret string, at time.Time) string {
	seconds := strconv.FormatInt(at.Unix(), 10)
	digest := hmac.New(sha256.New, []byte(secret))
	digest.Write([]byte(seconds + "." + payload))
	return "t=" + seconds + ",v1=" + hex.EncodeToString(digest.Sum(nil))
}

func refusalOf(payload, signature, secret string, options ...WebhookOption) string {
	_, err := VerifyWebhook([]byte(payload), signature, secret, options...)
	if err == nil {
		return "accepted"
	}
	var failed *Error
	if errors.As(err, &failed) {
		return failed.Code + ": " + failed.Message
	}
	return "not an *Error: " + err.Error()
}

func TestReturnsTheEventOfADeliveryTheAPISigned(t *testing.T) {
	event, err := VerifyWebhook([]byte(testPayload), signedAt(testPayload, testSecret, time.Now()), testSecret)
	if err != nil {
		t.Fatal(err)
	}
	wanted := &WebhookEvent{
		ID:        "evt_1",
		Type:      "email.delivered",
		CreatedAt: "2026-11-26T10:00:00.000Z",
		Data:      map[string]any{"emailId": "em_1"},
	}
	if !reflect.DeepEqual(event, wanted) {
		t.Fatalf("the event is %+v", event)
	}
	if SignatureHeader != strings.ToLower(SignatureHeader) || SignatureHeader == "" {
		t.Fatalf("the header is %q", SignatureHeader)
	}
}

func TestTakesAnyOneOfSeveralSignatures(t *testing.T) {
	parts := strings.Split(signedAt(testPayload, testSecret, time.Now()), ",")
	header := parts[0] + ",v1=00ff," + parts[1]
	if got := refusalOf(testPayload, header, testSecret); got != "accepted" {
		t.Fatalf("several signatures gave %s", got)
	}
}

func TestRefusesAChangedBodyAWrongSecretAndAnOldDelivery(t *testing.T) {
	now := time.Now()
	signature := signedAt(testPayload, testSecret, now)
	if got := refusalOf(strings.Replace(testPayload, "em_1", "em_2", 1), signature, testSecret); !strings.Contains(got, "does not match") {
		t.Fatalf("a changed body gave %s", got)
	}
	if got := refusalOf(testPayload, signature, "whsec_another"); !strings.HasPrefix(got, codeInvalidSignature) {
		t.Fatalf("a wrong secret gave %s", got)
	}
	later := now.Add(time.Hour)
	if got := refusalOf(testPayload, signature, testSecret, WithNow(later)); !strings.Contains(got, "too old") {
		t.Fatalf("an old delivery gave %s", got)
	}
	if got := refusalOf(testPayload, signature, testSecret, WithNow(later), WithTolerance(2*time.Hour)); got != "accepted" {
		t.Fatalf("a wider tolerance gave %s", got)
	}
}

func TestRefusesAMissingOrUnreadableSignature(t *testing.T) {
	now := strconv.FormatInt(time.Now().Unix(), 10)
	for _, signature := range []string{"", "t=abc,v1=00", "t=" + now, "t=NaN,v1=00", "t=Inf,v1=00", "v1=00"} {
		if got := refusalOf(testPayload, signature, testSecret); !strings.Contains(got, "no signature") {
			t.Fatalf("the signature %q gave %s", signature, got)
		}
	}
}

func TestSaysAWebhookCannotBeCheckedWithoutItsSecret(t *testing.T) {
	got := refusalOf(testPayload, signedAt(testPayload, testSecret, time.Now()), "")
	if !strings.HasPrefix(got, codeInvalidSignature) || !strings.Contains(got, "signing secret") {
		t.Fatalf("no secret gave %s", got)
	}
}

func TestRefusesABodyThatIsNotAnEvent(t *testing.T) {
	for _, payload := range []string{"[]", "{", `{"id":1,"type":"email.sent"}`, `{"id":"evt_1"}`} {
		got := refusalOf(payload, signedAt(payload, testSecret, time.Now()), testSecret)
		if !strings.Contains(got, "not the JSON of an event") {
			t.Fatalf("the body %s gave %s", payload, got)
		}
	}
}

func TestRefusesAToleranceThatWouldTurnTheAgeCheckOff(t *testing.T) {
	got := refusalOf(testPayload, signedAt(testPayload, testSecret, time.Now()), testSecret, WithTolerance(-time.Second))
	if !strings.HasPrefix(got, codeInvalidOption) {
		t.Fatalf("a negative tolerance gave %s", got)
	}
}
