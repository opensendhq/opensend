package opensend

import (
	"context"
	"reflect"
	"testing"
)

func pageOf(body string) reply {
	return reply{body: body, headers: map[string]string{"Content-Type": "application/json"}}
}

func targetsOf(seen []seenRequest) []string {
	targets := make([]string, 0, len(seen))
	for _, request := range seen {
		targets = append(targets, request.target)
	}
	return targets
}

func TestEachWalksAListByTheIDOfTheLastItem(t *testing.T) {
	server := newRecorder(t,
		pageOf(`{"object":"list","data":[{"id":"ct_1"},{"id":"ct_2"}],"total":3,"hasMore":true}`),
		pageOf(`{"object":"list","data":[{"id":"ct_3"}],"total":3,"hasMore":false}`),
	)
	client := clientFor(t, WithBaseURL(server.url))
	var walked []string
	input := &ContactsListInput{Q: String("ada"), Limit: Int(2)}
	for contact, err := range Each[ContactsListOutputData](context.Background(), client.Contacts.List, input) {
		if err != nil {
			t.Fatal(err)
		}
		walked = append(walked, contact.ID)
	}
	want := []string{"/v1/contacts?q=ada&limit=2", "/v1/contacts?q=ada&limit=2&after=ct_2"}
	if !reflect.DeepEqual(walked, []string{"ct_1", "ct_2", "ct_3"}) || !reflect.DeepEqual(targetsOf(server.requests()), want) {
		t.Fatalf("walked %v with %v", walked, targetsOf(server.requests()))
	}
}

func TestEachStartsAtAnOffsetOnceAndGoesOnByTheIDOfTheLastItem(t *testing.T) {
	server := newRecorder(t,
		pageOf(`{"object":"list","data":[{"id":"ct_3"},{"id":"ct_4"}],"total":5,"hasMore":true}`),
		pageOf(`{"object":"list","data":[{"id":"ct_5"}],"total":5,"hasMore":false}`),
	)
	client := clientFor(t, WithBaseURL(server.url))
	var walked []string
	input := &ContactsListInput{Limit: Int(2), Offset: Int(2)}
	for contact, err := range Each[ContactsListOutputData](context.Background(), client.Contacts.List, input) {
		if err != nil {
			t.Fatal(err)
		}
		walked = append(walked, contact.ID)
	}
	want := []string{"/v1/contacts?limit=2&offset=2", "/v1/contacts?limit=2&after=ct_4"}
	if !reflect.DeepEqual(walked, []string{"ct_3", "ct_4", "ct_5"}) || !reflect.DeepEqual(targetsOf(server.requests()), want) {
		t.Fatalf("walked %v with %v", walked, targetsOf(server.requests()))
	}
}

func TestEachWalksTheSuppressionsByTheCursorEachPageNames(t *testing.T) {
	server := newRecorder(t,
		pageOf(`{"object":"list","data":[{"id":"sup_1"}],"hasMore":true,"next":"n1","connected":true}`),
		pageOf(`{"object":"list","data":[{"id":"sup_2"}],"hasMore":false,"next":null,"connected":true}`),
	)
	client := clientFor(t, WithBaseURL(server.url))
	var walked []string
	for entry, err := range Each[SuppressionsListOutputData](context.Background(), client.Suppressions.List, nil) {
		if err != nil {
			t.Fatal(err)
		}
		walked = append(walked, entry.ID)
	}
	want := []string{"/v1/suppressions?limit=100", "/v1/suppressions?limit=100&cursor=n1"}
	if !reflect.DeepEqual(walked, []string{"sup_1", "sup_2"}) || !reflect.DeepEqual(targetsOf(server.requests()), want) {
		t.Fatalf("walked %v with %v", walked, targetsOf(server.requests()))
	}
}

func TestEachWalksAListWithNoCursorByOffset(t *testing.T) {
	server := newRecorder(t,
		pageOf(`{"object":"list","data":[{"version":3},{"version":2}],"total":9,"hasMore":true}`),
		pageOf(`{"object":"list","data":[{"version":1}],"total":9,"hasMore":true}`),
		pageOf(`{"object":"list","data":[],"total":9,"hasMore":false}`),
	)
	client := clientFor(t, WithBaseURL(server.url))
	versions := func(ctx context.Context, input *TemplatesVersionsInput) (*TemplatesVersionsOutput, error) {
		return client.Templates.Versions(ctx, "tpl_1", input)
	}
	var walked []int64
	for version, err := range Each[TemplatesVersionsOutputData](context.Background(), versions, &TemplatesVersionsInput{Limit: Int(2)}) {
		if err != nil {
			t.Fatal(err)
		}
		walked = append(walked, version.Version)
	}
	want := []string{
		"/v1/templates/tpl_1/versions?limit=2",
		"/v1/templates/tpl_1/versions?limit=2&offset=2",
		"/v1/templates/tpl_1/versions?limit=2&offset=3",
	}
	if !reflect.DeepEqual(walked, []int64{3, 2, 1}) || !reflect.DeepEqual(targetsOf(server.requests()), want) {
		t.Fatalf("walked %v with %v", walked, targetsOf(server.requests()))
	}
}

func TestEachAsksForTheNextPageOnlyWhenTheLoopGetsThere(t *testing.T) {
	server := newRecorder(t,
		pageOf(`{"object":"list","data":[{"id":"ct_1"},{"id":"ct_2"}],"total":3,"hasMore":true}`),
		pageOf(`{"object":"list","data":[{"id":"ct_3"}],"total":3,"hasMore":false}`),
	)
	client := clientFor(t, WithBaseURL(server.url))
	pages := Each[ContactsListOutputData](context.Background(), client.Contacts.List, nil)
	if len(server.requests()) != 0 {
		t.Fatal("a page was asked for before the loop began")
	}
	for range pages {
		break
	}
	if got := targetsOf(server.requests()); !reflect.DeepEqual(got, []string{"/v1/contacts?limit=100"}) {
		t.Fatalf("the loop asked for %v", got)
	}
}

func TestEachRefusesAListInputWithBeforeAndSendsNothing(t *testing.T) {
	server := newRecorder(t)
	client := clientFor(t, WithBaseURL(server.url))
	input := &ContactsListInput{Before: String("ct_9")}
	for _, err := range Each[ContactsListOutputData](context.Background(), client.Contacts.List, input) {
		if codeOf(err) != codeInvalidOption {
			t.Fatalf("before gave %v", err)
		}
	}
	if len(server.requests()) != 0 {
		t.Fatal("a list with before was sent")
	}
}
