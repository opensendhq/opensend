package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/opensendhq/opensend-go"
)

func main() {
	client, err := opensend.NewClient(
		opensend.WithAPIKey(os.Getenv("OPENSEND_API_KEY")),
		opensend.WithBaseURL("http://localhost:2222"),
		opensend.WithTimeout(10*time.Second),
	)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(client.BaseURL(), client.Timeout())
}
