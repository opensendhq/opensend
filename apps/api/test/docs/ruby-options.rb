require "opensend"

opensend = OpenSend::Client.new(
  ENV.fetch("OPENSEND_API_KEY"),
  base_url: "http://localhost:2222",
  timeout: 10,
)
