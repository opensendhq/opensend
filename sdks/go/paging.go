package opensend

import (
	"context"
	"encoding/json"
	"iter"
	"slices"
	"strconv"
)

const (
	limitField      = "limit"
	offsetField     = "offset"
	afterField      = "after"
	beforeField     = "before"
	cursorField     = "cursor"
	notAListMessage = "Each takes a list call of the client, such as client.Contacts.List, without Before."
)

type listPage[Item any] struct {
	name  string
	items []Item
	more  bool
	next  *string
}

func Each[Item, In, Out any, Page interface {
	*Out
	listPage() listPage[Item]
}](ctx context.Context, list func(context.Context, *In) (*Out, error), input *In) iter.Seq2[Item, error] {
	return func(yield func(Item, error) bool) {
		var zero Item
		asked, offset, err := askedOf(input)
		for err == nil {
			var given *In
			if given, err = inputOf[In](asked); err != nil {
				break
			}
			var answer *Out
			if answer, err = list(ctx, given); err != nil {
				break
			}
			page := Page(answer).listPage()
			for _, item := range page.items {
				if !yield(item, nil) {
					return
				}
			}
			if !following(page, asked, &offset) {
				return
			}
		}
		yield(zero, err)
	}
}

func following[Item any](page listPage[Item], asked map[string]json.RawMessage, offset *int) bool {
	if len(page.items) == 0 {
		return false
	}
	fields := listFields[page.name]
	if slices.Contains(fields, cursorField) {
		if page.next == nil || *page.next == "" {
			return false
		}
		asked[cursorField], _ = json.Marshal(*page.next)
		return true
	}
	if !page.more {
		return false
	}
	if last := idOf(page.items[len(page.items)-1]); last != "" && slices.Contains(fields, afterField) {
		asked[afterField], _ = json.Marshal(last)
		delete(asked, offsetField)
		return true
	}
	if !slices.Contains(fields, offsetField) {
		return false
	}
	*offset += len(page.items)
	asked[offsetField] = json.RawMessage(strconv.Itoa(*offset))
	return true
}

func askedOf(input any) (map[string]json.RawMessage, int, error) {
	asked := map[string]json.RawMessage{}
	raw, err := json.Marshal(input)
	if err != nil {
		return nil, 0, err
	}
	if err := json.Unmarshal(raw, &asked); err != nil {
		return nil, 0, err
	}
	if asked == nil {
		asked = map[string]json.RawMessage{}
	}
	if given, ok := asked[beforeField]; ok && !isNull(given) {
		return nil, 0, invalid(notAListMessage)
	}
	if given, ok := asked[limitField]; !ok || isNull(given) {
		asked[limitField] = json.RawMessage(strconv.Itoa(pageLimit))
	}
	offset := 0
	if given, ok := asked[offsetField]; ok {
		_ = json.Unmarshal(given, &offset)
	}
	return asked, offset, nil
}

func inputOf[In any](asked map[string]json.RawMessage) (*In, error) {
	raw, err := json.Marshal(asked)
	if err != nil {
		return nil, err
	}
	input := new(In)
	if err := json.Unmarshal(raw, input); err != nil {
		return nil, err
	}
	return input, nil
}

func idOf(item any) string {
	raw, err := json.Marshal(item)
	if err != nil {
		return ""
	}
	var found struct {
		ID any `json:"id"`
	}
	if json.Unmarshal(raw, &found) != nil {
		return ""
	}
	id, _ := found.ID.(string)
	return id
}
