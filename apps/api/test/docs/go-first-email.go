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
	email, err := client.Emails.Send(context.Background(), &opensend.EmailsSendInput{
		From:    opensend.String("Acme <hello@mail.example.com>"),
		To:      "ada@example.com",
		Subject: opensend.String("Your receipt for November"),
		HTML:    opensend.String("<p>Thanks for your order.</p>"),
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(email.ID, email.Status)
}
