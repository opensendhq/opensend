# frozen_string_literal: true

require "json"
require "net/http"
require "stringio"
require "uri"

$LOAD_PATH.unshift(ARGV.fetch(0))
require "opensend"

module EndToEnd
  WORLD_WAIT = 120
  HUMP = /([A-Z])/

  module_function

  def ruby_name(target, word)
    snake = word.gsub(HUMP) { "_#{Regexp.last_match(1).downcase}" }
    target.respond_to?("#{snake}_") ? "#{snake}_" : snake
  end

  def difference(got, wanted, path = "")
    if got.is_a?(Hash) && wanted.is_a?(Hash)
      (got.keys | wanted.keys).sort.each do |key|
        return "#{path}.#{key} is missing" unless got.key?(key)
        return "#{path}.#{key} was not expected" unless wanted.key?(key)

        found = difference(got[key], wanted[key], "#{path}.#{key}")
        return found unless found.empty?
      end
      return ""
    end
    if got.is_a?(Array) && wanted.is_a?(Array)
      return "#{path} holds #{got.size} items, not #{wanted.size}" unless got.size == wanted.size

      got.zip(wanted).each_with_index do |(one, other), index|
        found = difference(one, other, "#{path}[#{index}]")
        return found unless found.empty?
      end
      return ""
    end
    got.eql?(wanted) ? "" : "#{path.empty? ? "the answer" : path} is #{got.inspect}, not #{wanted.inspect}"
  end

  def plain(answer)
    JSON.parse(JSON.generate(answer))
  end

  def printed_by
    kept = $stdout
    $stdout = StringIO.new
    yield
    $stdout.string
  ensure
    $stdout = kept
  end
end

def fresh_binding
  binding
end

plan = JSON.parse($stdin.binmode.read.force_encoding(Encoding::UTF_8))
base = ENV.fetch("SDK_E2E_URL")
failures = []
counts = { "methods" => 0, "examples" => 0, "snippets" => 0, "webhooks" => 0 }

world = lambda do |method|
  uri = URI("#{base}#{plan["control"]}")
  answer = Net::HTTP.start(uri.hostname, uri.port, read_timeout: EndToEnd::WORLD_WAIT) do |http|
    http.post(uri.path, JSON.generate({ method: method }), "Content-Type" => "application/json")
  end
  JSON.parse(answer.body).fetch("key")
end

checked = lambda do |name, answer, wanted|
  found = EndToEnd.difference(EndToEnd.plain(answer), wanted)
  failures << "#{name}: #{found}" unless found.empty?
end

plan["methods"].each do |method|
  name = method["name"]
  begin
    client = OpenSend::Client.new(world.call(name), base_url: base)
    resource = client.public_send(EndToEnd.ruby_name(client, method["namespace"]))
    call = EndToEnd.ruby_name(resource, method["call"])
    sample = method["sample"].transform_keys(&:to_sym)
    answer =
      if method["idOnly"]
        resource.public_send(call, sample.fetch(:id))
      elsif method["idFirst"]
        id = sample.delete(:id)
        sample.empty? ? resource.public_send(call, id) : resource.public_send(call, id, sample)
      else
        sample.empty? ? resource.public_send(call) : resource.public_send(call, sample)
      end
    checked.call(name, answer, method["expected"])
    counts["methods"] += 1
  rescue StandardError => error
    failures << "#{name}: #{error.class}: #{error.message}"
  end
end

plan["methods"].each do |method|
  next if method["example"].nil?

  name = method["name"]
  begin
    scope = fresh_binding
    scope.local_variable_set(plan["client"], OpenSend::Client.new(world.call(name), base_url: base))
    checked.call("the example of #{name}", scope.eval(method["example"], "(the example of #{name})"), method["expected"])
    counts["examples"] += 1
  rescue StandardError => error
    failures << "the example of #{name}: #{error.class}: #{error.message}"
  end
end

delivery = plan["delivery"]
plan["snippets"].each do |snippet|
  name = snippet["name"]
  begin
    ENV[OpenSend.const_get(:KEY_ENV)] = world.call(nil)
    ENV[OpenSend.const_get(:URL_ENV)] = base
    ENV["WEBHOOK_SECRET"] = delivery["secret"]
    scope = fresh_binding
    scope.local_variable_set(:delivery, delivery)
    lines = EndToEnd.printed_by { scope.eval("#{snippet["code"]}\n#{snippet["tail"]}", "(#{name})") }.lines.map(&:chomp)
    wanted = snippet["lines"]
    alike = lines.size == wanted.size &&
            wanted.zip(lines).all? { |pattern, line| Regexp.new("\\A(?:#{pattern})\\z").match?(line) }
    failures << "#{name} printed #{lines.inspect}, not lines like #{wanted.inspect}" unless alike
    counts["snippets"] += 1
  rescue StandardError => error
    failures << "#{name}: #{error.class}: #{error.message}"
  end
end

event = JSON.parse(delivery["body"])["id"]
[[delivery["printed"], delivery["printedAt"]], [delivery["fresh"], nil]].each do |signature, now|
  verified = OpenSend.verify_webhook(payload: delivery["body"], signature: signature, secret: delivery["secret"], now: now)
  failures << "the delivery #{signature} gave the event #{verified[:id]}" unless verified[:id] == event
  counts["webhooks"] += 1
rescue StandardError => error
  failures << "the delivery #{signature}: #{error.class}: #{error.message}"
end
begin
  OpenSend.verify_webhook(payload: "#{delivery["body"]} ", signature: delivery["fresh"], secret: delivery["secret"])
  failures << "a changed delivery was taken"
rescue OpenSend::Error => error
  failures << "a changed delivery was refused with #{error.code}" unless error.code == "invalid_signature"
end
unless OpenSend::SIGNATURE_HEADER == OpenSend::SIGNATURE_HEADER.downcase
  failures << "the signature header #{OpenSend::SIGNATURE_HEADER} is not lower case"
end

puts JSON.generate(counts.merge("failures" => failures))
exit(failures.empty? ? 0 : 1)
