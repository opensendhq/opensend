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
	ctx := context.Background()

	bounced, err := client.Emails.List(ctx, &opensend.EmailsListInput{
		Status: opensend.String("bounced"),
		Limit:  opensend.Int(20),
	})
	if err != nil {
		log.Fatal(err)
	}

	email, err := client.Emails.Get(ctx, "em_02")
	if err != nil {
		log.Fatal(err)
	}

	moved, err := client.Emails.Update(ctx, "em_09", &opensend.EmailsUpdateInput{
		ScheduledAt: "2026-12-05T09:00:00Z",
	})
	if err != nil {
		log.Fatal(err)
	}

	sent, err := client.Emails.Send(ctx, &opensend.EmailsSendInput{
		From:           opensend.String("Acme <hello@mail.example.com>"),
		To:             "ada@example.com",
		Subject:        opensend.String("Your receipt for November"),
		Text:           opensend.String("Thanks for your order."),
		IdempotencyKey: opensend.String("receipt-2026-11-ada"),
	})
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println(bounced.Total, email.Status, *moved.ScheduledAt, sent.ID)
}
