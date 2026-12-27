package opensend

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"math/rand/v2"
	"net"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	jsonType           = "application/json"
	idField            = "id"
	secureScheme       = "https"
	plainScheme        = "http"
	trailingSlashes    = "/"
	handshakeTimeout   = 10 * time.Second
	keptFor            = 30 * time.Second
	keptConnections    = 10
	lowestPort         = 1
	highestPort        = 65535
	hexDigits          = "0123456789ABCDEF"
	segmentPunctuation = "-_.!~*'()"
	formPunctuation    = "*-._"
	digits             = "0123456789"
	idempotencyField   = "idempotencyKey"
)

const (
	missingKeyMessage = "Give an API key: " + packageName + ".NewClient(" + packageName +
		".WithAPIKey(key)), or set " + apiKeyEnv + "."
	invalidTimeoutMessage = "Give WithTimeout a duration above 0 and up to 2147483647 milliseconds."
	invalidRetriesMessage = "Give WithMaxRetries a number from 0 to 10."
	redirectMessage       = "The API answered with a redirect, which the client does not follow, so the key " +
		"never goes to another address. Check WithBaseURL or " + baseURLEnv + "."
)

var (
	pathParameter = regexp.MustCompile(`:([A-Za-z][A-Za-z0-9]*)`)
	bodyVerbs     = map[string]bool{http.MethodPost: true, http.MethodPatch: true, http.MethodPut: true}
	redirects     = map[int]bool{
		http.StatusMovedPermanently:  true,
		http.StatusFound:             true,
		http.StatusSeeOther:          true,
		http.StatusTemporaryRedirect: true,
		http.StatusPermanentRedirect: true,
	}
	loopbacks   = map[string]bool{"localhost": true, "127.0.0.1": true, "::1": true}
	dotSegments = map[string]bool{".": true, "..": true}
)

type Option func(*clientOptions)

type clientOptions struct {
	apiKey     *string
	baseURL    *string
	timeout    *time.Duration
	maxRetries *int
	httpClient *http.Client
}

func WithAPIKey(key string) Option {
	return func(options *clientOptions) { options.apiKey = &key }
}

func WithBaseURL(address string) Option {
	return func(options *clientOptions) { options.baseURL = &address }
}

func WithTimeout(timeout time.Duration) Option {
	return func(options *clientOptions) { options.timeout = &timeout }
}

func WithMaxRetries(count int) Option {
	return func(options *clientOptions) { options.maxRetries = &count }
}

func WithHTTPClient(client *http.Client) Option {
	return func(options *clientOptions) { options.httpClient = client }
}

type settings struct {
	apiKey     string
	baseURL    string
	timeout    time.Duration
	maxRetries int
	http       *http.Client
}

type field struct {
	name  string
	value json.RawMessage
}

func NewClient(options ...Option) (*Client, error) {
	if inBrowser() {
		return nil, &Error{Message: messageBrowser, Code: codeBrowser}
	}
	var chosen clientOptions
	for _, option := range options {
		if option != nil {
			option(&chosen)
		}
	}
	key := os.Getenv(apiKeyEnv)
	if chosen.apiKey != nil {
		key = *chosen.apiKey
	}
	key = strings.TrimSpace(key)
	if key == "" {
		return nil, &Error{Message: missingKeyMessage, Code: codeMissingKey}
	}
	if !printable(key) {
		return nil, invalid(messageInvalidKey)
	}
	address := os.Getenv(baseURLEnv)
	if chosen.baseURL != nil {
		address = *chosen.baseURL
	}
	baseURL, err := addressOf(strings.TrimRight(strings.TrimSpace(address), trailingSlashes))
	if err != nil {
		return nil, err
	}
	timeout := defaultTimeout
	if chosen.timeout != nil {
		if *chosen.timeout <= 0 || *chosen.timeout > maxTimeout {
			return nil, invalid(invalidTimeoutMessage)
		}
		timeout = *chosen.timeout
	}
	maxRetries := 0
	if chosen.maxRetries != nil {
		if *chosen.maxRetries < 0 || *chosen.maxRetries > retriesMax {
			return nil, invalid(invalidRetriesMessage)
		}
		maxRetries = *chosen.maxRetries
	}
	config := &settings{
		apiKey:     key,
		baseURL:    baseURL,
		timeout:    timeout,
		maxRetries: maxRetries,
		http:       httpClientOf(chosen.httpClient),
	}
	return newClient(config), nil
}

func (c *Client) BaseURL() string {
	return c.settings.baseURL
}

func (c *Client) Timeout() time.Duration {
	return c.settings.timeout
}

func (c *Client) MaxRetries() int {
	return c.settings.maxRetries
}

func (c *Client) String() string {
	return packageName + ".Client{BaseURL: " + strconv.Quote(c.settings.baseURL) + "}"
}

func (c *Client) GoString() string {
	return c.String()
}

func printable(key string) bool {
	for index := 0; index < len(key); index++ {
		if key[index] < '!' || key[index] > '~' {
			return false
		}
	}
	return true
}

func addressOf(given string) (string, error) {
	if given == "" {
		return defaultBaseURL, nil
	}
	if strings.ContainsFunc(given, func(r rune) bool { return r <= ' ' || r == 0x7f }) {
		return "", invalid(messageInvalidAddress)
	}
	parsed, err := url.Parse(given)
	if err != nil {
		return "", invalid(messageInvalidAddress)
	}
	host := strings.ToLower(parsed.Hostname())
	secure := parsed.Scheme == secureScheme || (parsed.Scheme == plainScheme && loopbacks[host])
	if !secure || host == "" {
		return "", invalid(messageInvalidAddress)
	}
	if port := parsed.Port(); port != "" {
		number, err := strconv.Atoi(port)
		if err != nil || number < lowestPort || number > highestPort {
			return "", invalid(messageInvalidAddress)
		}
	}
	return given, nil
}

var sharedTransport = sync.OnceValue(newTransport)

func httpClientOf(given *http.Client) *http.Client {
	client := &http.Client{Transport: sharedTransport()}
	if given != nil {
		copied := *given
		client = &copied
	}
	client.CheckRedirect = refuseRedirect
	return client
}

func newTransport() *http.Transport {
	protocols := new(http.Protocols)
	protocols.SetHTTP1(true)
	return &http.Transport{
		Proxy:               http.ProxyFromEnvironment,
		DialContext:         new(net.Dialer).DialContext,
		TLSHandshakeTimeout: handshakeTimeout,
		IdleConnTimeout:     keptFor,
		MaxIdleConnsPerHost: keptConnections,
		Protocols:           protocols,
	}
}

func refuseRedirect(*http.Request, []*http.Request) error {
	return http.ErrUseLastResponse
}

func call[T any](ctx context.Context, client *Client, name, verb, path string, id *string, input any) (*T, error) {
	output := new(T)
	if err := client.settings.send(ctx, name, verb, path, id, input, output); err != nil {
		return nil, err
	}
	return output, nil
}

func (s *settings) send(ctx context.Context, name, verb, path string, id *string, input, output any) error {
	if ctx == nil {
		ctx = context.Background()
	}
	target, body, err := requestOf(name, verb, path, id, input)
	if err != nil {
		return err
	}
	keyed := keyedOf(input)
	for attempt := 0; ; attempt++ {
		err := s.once(ctx, verb, target, body, output)
		var failed *Error
		if err == nil || !errors.As(err, &failed) || attempt >= s.maxRetries || !retryable(failed, verb, keyed) {
			return err
		}
		if err := pause(ctx, waitOf(failed, attempt)); err != nil {
			return err
		}
	}
}

func (s *settings) once(ctx context.Context, verb, target string, body []byte, output any) error {
	timed, cancel := context.WithTimeout(ctx, s.timeout)
	defer cancel()
	var reader io.Reader
	if body != nil {
		reader = bytes.NewReader(body)
	}
	request, err := http.NewRequestWithContext(timed, verb, s.baseURL+target, reader)
	if err != nil {
		return &Error{Message: messageNetwork, Code: codeNetwork, Cause: err}
	}
	request.Header.Set("Authorization", "Bearer "+s.apiKey)
	request.Header.Set("Accept", jsonType)
	request.Header.Set("User-Agent", userAgent)
	if body != nil {
		request.Header.Set("Content-Type", jsonType)
	}
	response, err := s.http.Do(request)
	if err != nil {
		return stopped(ctx, timed, err)
	}
	defer response.Body.Close()
	status := response.StatusCode
	requestID := response.Header.Get(requestIDHeader)
	if redirects[status] {
		return &Error{Message: redirectMessage, Code: codeUnexpected, Status: status, RequestID: requestID}
	}
	text, readErr := io.ReadAll(response.Body)
	if status < http.StatusOK || status >= http.StatusMultipleChoices {
		return refusal(text, readErr, status, requestID, retryAfterOf(response.Header))
	}
	if readErr != nil {
		if ctx.Err() != nil || timed.Err() != nil {
			return stopped(ctx, timed, readErr)
		}
		return &Error{Message: messageUnexpected, Code: codeUnexpected, Status: status, RequestID: requestID, Cause: readErr}
	}
	if err := json.Unmarshal(text, output); err != nil {
		return &Error{Message: messageUnexpected, Code: codeUnexpected, Status: status, RequestID: requestID, Cause: err}
	}
	return nil
}

func stopped(ctx, timed context.Context, cause error) *Error {
	if ctx.Err() != nil {
		return &Error{Message: messageAborted, Code: codeAborted, Cause: cause}
	}
	var late net.Error
	if timed.Err() != nil || (errors.As(cause, &late) && late.Timeout()) {
		return &Error{Message: messageTimeout, Code: codeTimeout, Cause: cause}
	}
	return &Error{Message: messageNetwork, Code: codeNetwork, Cause: cause}
}

func keyedOf(input any) bool {
	fields, err := fieldsOf(input)
	if err != nil {
		return false
	}
	for _, entry := range fields {
		if entry.name == idempotencyField && !isNull(entry.value) && textOf(entry.value) != "" {
			return true
		}
	}
	return false
}

func retryable(failed *Error, verb string, keyed bool) bool {
	if failed.Code == codeAborted {
		return false
	}
	if failed.Status == rateLimited {
		return true
	}
	if !safeVerbs[verb] && !keyed {
		return false
	}
	if failed.Status == 0 {
		return failed.Code == codeNetwork || failed.Code == codeTimeout
	}
	return retryStatuses[failed.Status]
}

func waitOf(failed *Error, attempt int) time.Duration {
	if failed.RetryAfter != nil {
		if *failed.RetryAfter >= int(retryWaitMax/time.Second) {
			return retryWaitMax
		}
		return time.Duration(*failed.RetryAfter) * time.Second
	}
	grown := min(retryBase<<min(attempt, retriesMax), retryWaitMax)
	return grown/2 + rand.N(grown/2+1)
}

func pause(ctx context.Context, wait time.Duration) error {
	timer := time.NewTimer(wait)
	defer timer.Stop()
	select {
	case <-ctx.Done():
		return &Error{Message: messageAborted, Code: codeAborted, Cause: ctx.Err()}
	case <-timer.C:
		return nil
	}
}

func retryAfterOf(header http.Header) *int {
	given := strings.TrimSpace(header.Get(retryAfterHeader))
	if given != "" && strings.Trim(given, digits) == "" {
		seconds, err := strconv.Atoi(given)
		if err != nil {
			seconds = math.MaxInt
		}
		return &seconds
	}
	at, err := http.ParseTime(given)
	if err != nil {
		return nil
	}
	seconds := max(0, int(math.Ceil(time.Until(at).Seconds())))
	return &seconds
}

func refusal(text []byte, readErr error, status int, requestID string, retryAfter *int) *Error {
	detail := map[string]any{}
	var parsed map[string]any
	if readErr == nil && json.Unmarshal(text, &parsed) == nil {
		if inner, ok := parsed["error"].(map[string]any); ok {
			detail = inner
		}
	}
	return &Error{
		Message:    textOr(detail["message"], messageUnexpected),
		Code:       textOr(detail["code"], codeUnexpected),
		Type:       textOr(detail["type"], ""),
		Status:     status,
		RequestID:  textOr(detail["requestId"], requestID),
		RetryAfter: retryAfter,
	}
}

func textOr(value any, fallback string) string {
	if text, ok := value.(string); ok && text != "" {
		return text
	}
	return fallback
}

func requestOf(name, verb, path string, id *string, input any) (string, []byte, error) {
	fields, err := fieldsOf(input)
	if err != nil {
		return "", nil, fmt.Errorf("%s: %w", name, err)
	}
	if id != nil {
		quoted, err := encoded(*id)
		if err != nil {
			return "", nil, fmt.Errorf("%s: %w", name, err)
		}
		fields = append(without(fields, idField), field{name: idField, value: quoted})
	}
	target, rest, err := filled(name, path, fields)
	if err != nil {
		return "", nil, err
	}
	if bodyVerbs[verb] {
		return target, bodyOf(rest), nil
	}
	return target + queryOf(rest), nil, nil
}

func fieldsOf(input any) ([]field, error) {
	raw, err := encoded(input)
	if err != nil {
		return nil, err
	}
	decoder := json.NewDecoder(bytes.NewReader(raw))
	start, err := decoder.Token()
	if err != nil || start == nil {
		return nil, err
	}
	if delim, ok := start.(json.Delim); !ok || delim != '{' {
		return nil, errors.New("the input is not a JSON object")
	}
	var fields []field
	for decoder.More() {
		key, err := decoder.Token()
		if err != nil {
			return nil, err
		}
		name, _ := key.(string)
		var value json.RawMessage
		if err := decoder.Decode(&value); err != nil {
			return nil, err
		}
		fields = append(fields, field{name: name, value: value})
	}
	return fields, nil
}

func without(fields []field, name string) []field {
	kept := make([]field, 0, len(fields))
	for _, entry := range fields {
		if entry.name != name {
			kept = append(kept, entry)
		}
	}
	return kept
}

func filled(name, path string, fields []field) (string, []field, error) {
	var built strings.Builder
	rest := fields
	last := 0
	for _, match := range pathParameter.FindAllStringSubmatchIndex(path, -1) {
		param := path[match[2]:match[3]]
		place := -1
		for index, entry := range rest {
			if entry.name == param {
				place = index
			}
		}
		if place < 0 || isNull(rest[place].value) || string(rest[place].value) == `""` {
			return "", nil, &Error{Message: name + " needs " + param + ".", Code: codeMissingParameter}
		}
		text := textOf(rest[place].value)
		if dotSegments[text] {
			return "", nil, &Error{Message: name + " cannot take . or .. as " + param + ".", Code: codeMissingParameter}
		}
		rest = append(rest[:place:place], rest[place+1:]...)
		built.WriteString(path[last:match[0]])
		built.WriteString(escaped(text, segmentPunctuation, false))
		last = match[1]
	}
	built.WriteString(path[last:])
	return built.String(), rest, nil
}

func isNull(raw json.RawMessage) bool {
	return string(bytes.TrimSpace(raw)) == nullText
}

func textOf(raw json.RawMessage) string {
	if len(raw) > 0 && raw[0] == '"' {
		var text string
		if json.Unmarshal(raw, &text) == nil {
			return text
		}
	}
	return string(raw)
}

func bodyOf(fields []field) []byte {
	var built bytes.Buffer
	built.WriteByte('{')
	for index, entry := range fields {
		if index > 0 {
			built.WriteByte(',')
		}
		name, _ := encoded(entry.name)
		built.Write(name)
		built.WriteByte(':')
		built.Write(entry.value)
	}
	built.WriteByte('}')
	return built.Bytes()
}

func queryOf(fields []field) string {
	var pairs []string
	add := func(name string, raw json.RawMessage) {
		pairs = append(pairs, escaped(name, formPunctuation, true)+"="+escaped(textOf(raw), formPunctuation, true))
	}
	for _, entry := range fields {
		if isNull(entry.value) {
			continue
		}
		var items []json.RawMessage
		if entry.value[0] == '[' && json.Unmarshal(entry.value, &items) == nil {
			for _, item := range items {
				add(entry.name, item)
			}
			continue
		}
		add(entry.name, entry.value)
	}
	if len(pairs) == 0 {
		return ""
	}
	return "?" + strings.Join(pairs, "&")
}

func escaped(text, punctuation string, form bool) string {
	var built strings.Builder
	for index := 0; index < len(text); index++ {
		character := text[index]
		switch {
		case form && character == ' ':
			built.WriteByte('+')
		case 'A' <= character && character <= 'Z', 'a' <= character && character <= 'z',
			'0' <= character && character <= '9', strings.IndexByte(punctuation, character) >= 0:
			built.WriteByte(character)
		default:
			built.WriteByte('%')
			built.WriteByte(hexDigits[character>>4])
			built.WriteByte(hexDigits[character&0x0f])
		}
	}
	return built.String()
}
