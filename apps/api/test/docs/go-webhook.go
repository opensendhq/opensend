package main

import (
	"fmt"
	"io"
	"net/http"
	"os"

	"github.com/opensendhq/opensend-go"
)

func handle(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	signature := r.Header.Get(opensend.SignatureHeader)
	event, err := opensend.VerifyWebhook(body, signature, os.Getenv("WEBHOOK_SECRET"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	if event.Type == "email.bounced" {
		fmt.Println(event.Data["emailId"], event.Data["detail"])
	}
	fmt.Fprint(w, "ok")
}
