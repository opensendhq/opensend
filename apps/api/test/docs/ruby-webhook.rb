require "opensend"

def handle(body, headers)
  event = OpenSend.verify_webhook(
    payload: body,
    signature: headers[OpenSend::SIGNATURE_HEADER],
    secret: ENV.fetch("WEBHOOK_SECRET"),
  )
  puts "#{event[:data][:emailId]} #{event[:data][:detail]}" if event[:type] == "email.bounced"
  [200, "ok"]
rescue OpenSend::Error => error
  [400, error.message]
end
