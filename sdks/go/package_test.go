package opensend

import (
	"context"
	"go/parser"
	"go/token"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"testing"
)

var (
	semanticVersion = regexp.MustCompile(`^\d+\.\d+\.\d+$`)
	goVersion       = regexp.MustCompile(`(?m)^go (\d+)\.(\d+)$`)
	moduleLine      = regexp.MustCompile(`(?m)^module (\S+)$`)
	toolchain       = regexp.MustCompile(`^go(\d+)\.(\d+)`)
	keptComment     = regexp.MustCompile(`^(//go:build |// Code generated .* DO NOT EDIT\.$)`)
)

func TestEveryResourceIsAFieldAndEveryCallAMethodThatTakesAContext(t *testing.T) {
	client := clientFor(t, WithBaseURL("https://mail.example.com"))
	value := reflect.ValueOf(client).Elem()
	contextType := reflect.TypeFor[context.Context]()
	errorType := reflect.TypeFor[error]()
	resources, calls := 0, 0
	for index := range value.NumField() {
		field := value.Type().Field(index)
		if !field.IsExported() {
			continue
		}
		resource := value.Field(index)
		if resource.Kind() != reflect.Pointer || resource.IsNil() {
			t.Fatalf("the resource %s is not made", field.Name)
		}
		resources++
		for place := range resource.Type().NumMethod() {
			method := resource.Type().Method(place)
			signature := method.Type
			if signature.NumIn() < 2 || signature.In(1) != contextType || signature.NumOut() != 2 ||
				signature.Out(0).Kind() != reflect.Pointer || signature.Out(1) != errorType {
				t.Fatalf("%s.%s has the signature %s", field.Name, method.Name, signature)
			}
			calls++
		}
	}
	if resources < 20 || calls < 100 {
		t.Fatalf("the client has %d resources and %d calls", resources, calls)
	}
}

func TestTheModuleNamesTheGoItNeedsAndThisGoIsNewEnough(t *testing.T) {
	text, err := os.ReadFile("go.mod")
	if err != nil {
		t.Fatal(err)
	}
	module := moduleLine.FindSubmatch(text)
	floor := goVersion.FindSubmatch(text)
	running := toolchain.FindStringSubmatch(runtime.Version())
	if module == nil || floor == nil || running == nil {
		t.Fatalf("go.mod is %s and the toolchain %s", text, runtime.Version())
	}
	if !strings.HasSuffix(string(module[1]), "/"+packageName+"-go") {
		t.Fatalf("the module is %s", module[1])
	}
	if number(running[1])*1000+number(running[2]) < number(string(floor[1]))*1000+number(string(floor[2])) {
		t.Fatalf("this is %s, older than the go %s.%s the module needs", runtime.Version(), floor[1], floor[2])
	}
	if !semanticVersion.MatchString(Version) {
		t.Fatalf("the version is %q", Version)
	}
}

func TestEveryFileBelongsToThePackageAndCarriesNoComment(t *testing.T) {
	files, err := filepath.Glob("*.go")
	if err != nil || len(files) < 10 {
		t.Fatalf("found %v, %v", files, err)
	}
	for _, file := range files {
		parsed, err := parser.ParseFile(token.NewFileSet(), file, nil, parser.ParseComments)
		if err != nil {
			t.Fatal(err)
		}
		if parsed.Name.Name != packageName {
			t.Fatalf("%s is in the package %s", file, parsed.Name.Name)
		}
		for _, group := range parsed.Comments {
			for _, comment := range group.List {
				if !keptComment.MatchString(comment.Text) {
					t.Fatalf("%s has the comment %q", file, comment.Text)
				}
			}
		}
	}
}

func number(text string) int {
	value, _ := strconv.Atoi(text)
	return value
}
