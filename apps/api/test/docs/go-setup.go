package main

import (
	"context"
	"fmt"
	"log"

	"github.com/opensendhq/opensend-go"
)

func main() {
	client, err := opensend.NewClient()
	if err != nil {
		log.Fatal(err)
	}
	account, err := client.Account.Get(context.Background())
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(account.Kind)
}
