Mix.install([{:req, "~> 0.7"}])

response =
  Req.post!("https://api.opensend.sh/v1/emails",
    auth: {:bearer, System.fetch_env!("OPENSEND_API_KEY")},
    json: %{
      from: "Acme <hello@mail.example.com>",
      to: "ada@example.com",
      subject: "Your receipt for November",
      html: "<p>Thanks for your order.</p>"
    }
  )

IO.puts("#{response.body["id"]} #{response.body["status"]}")
