package main

import (
	"context"
	"errors"
	"fmt"
	"log"

	"github.com/opensendhq/opensend-go"
)

func main() {
	client, err := opensend.NewClient()
	if err != nil {
		log.Fatal(err)
	}
	_, err = client.Domains.Create(context.Background(), &opensend.DomainsCreateInput{
		Name: "mail.example.com",
	})
	var failed *opensend.Error
	if errors.As(err, &failed) && failed.Code == "domain_taken" {
		fmt.Println(failed.Message, failed.Status, failed.RequestID)
		return
	}
	if err != nil {
		log.Fatal(err)
	}
}
