package opensend

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"math"
	"strconv"
	"strings"
	"time"
)

const (
	signatureTime    = "t"
	signatureVersion = "v1"
	signaturePart    = ","
	signaturePair    = "="
	invalidTolerance = "Give WithTolerance a duration of 0 or more."
)

type WebhookEvent struct {
	ID        string         `json:"id"`
	Type      string         `json:"type"`
	CreatedAt string         `json:"createdAt"`
	Data      map[string]any `json:"data"`
}

type WebhookOption func(*webhookCheck)

type webhookCheck struct {
	tolerance time.Duration
	now       time.Time
}

func WithTolerance(tolerance time.Duration) WebhookOption {
	return func(check *webhookCheck) { check.tolerance = tolerance }
}

func WithNow(now time.Time) WebhookOption {
	return func(check *webhookCheck) { check.now = now }
}

func VerifyWebhook(payload []byte, signature, secret string, options ...WebhookOption) (*WebhookEvent, error) {
	check := webhookCheck{tolerance: defaultTolerance}
	for _, option := range options {
		if option != nil {
			option(&check)
		}
	}
	if check.tolerance < 0 {
		return nil, invalid(invalidTolerance)
	}
	if check.now.IsZero() {
		check.now = time.Now()
	}
	seconds := ""
	var given []string
	timeFound := false
	for _, part := range strings.Split(signature, signaturePart) {
		pieces := strings.Split(strings.TrimSpace(part), signaturePair)
		value := ""
		if len(pieces) > 1 {
			value = pieces[1]
		}
		if pieces[0] == signatureTime && !timeFound {
			seconds, timeFound = value, true
		}
		if pieces[0] == signatureVersion && value != "" {
			given = append(given, value)
		}
	}
	at, err := strconv.ParseFloat(strings.TrimSpace(seconds), 64)
	if seconds == "" || err != nil || math.IsNaN(at) || math.IsInf(at, 0) || len(given) == 0 {
		return nil, refusedWebhook(messageSignatureMissing)
	}
	drift := math.Abs(float64(check.now.UnixNano())/float64(time.Second) - at)
	if drift > check.tolerance.Seconds() {
		return nil, refusedWebhook(messageSignatureOld)
	}
	if secret == "" {
		return nil, refusedWebhook(messageNoSecret)
	}
	digest := hmac.New(sha256.New, []byte(secret))
	digest.Write([]byte(seconds + "."))
	digest.Write(payload)
	expected := []byte(hex.EncodeToString(digest.Sum(nil)))
	matched := false
	for _, value := range given {
		if hmac.Equal([]byte(value), expected) {
			matched = true
		}
	}
	if !matched {
		return nil, refusedWebhook(messageSignatureWrong)
	}
	return eventOf(payload)
}

func eventOf(payload []byte) (*WebhookEvent, error) {
	var fields map[string]json.RawMessage
	if json.Unmarshal(payload, &fields) != nil || !isText(fields["id"]) || !isText(fields["type"]) {
		return nil, refusedWebhook(messageSignatureBody)
	}
	var event WebhookEvent
	if json.Unmarshal(payload, &event) != nil {
		return nil, refusedWebhook(messageSignatureBody)
	}
	return &event, nil
}

func isText(raw json.RawMessage) bool {
	var text string
	return len(raw) > 0 && raw[0] == '"' && json.Unmarshal(raw, &text) == nil
}

func refusedWebhook(message string) *Error {
	return &Error{Message: message, Code: codeInvalidSignature}
}
