require "opensend"

opensend = OpenSend::Client.new

email = opensend.emails.send(
  from: "Acme <hello@mail.example.com>",
  to: "ada@example.com",
  subject: "Your receipt for November",
  html: "<p>Thanks for your order.</p>",
)

puts "#{email[:id]} #{email[:status]}"
