require "opensend"

opensend = OpenSend::Client.new

begin
  opensend.domains.create(name: "mail.example.com")
rescue OpenSend::Error => error
  raise unless error.code == "domain_taken"

  puts "#{error.message} #{error.status} #{error.request_id}"
end
