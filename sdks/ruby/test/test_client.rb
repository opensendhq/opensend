# frozen_string_literal: true

require "minitest/autorun"
require "opensend"
require_relative "harness"

class SettingsTest < Minitest::Test
  include Harness::Helpers

  def test_reads_the_key_and_the_address_from_the_environment
    Harness::Server.open(Harness.json({ object: "account" })) do |server|
      with_env("OPENSEND_API_KEY" => "os_from_env", "OPENSEND_API_URL" => "#{server.url}/") do
        client = OpenSend::Client.new
        assert_equal server.url, client.base_url
        assert_equal({ object: "account" }, client.account.get)
      end
      assert_equal "Bearer os_from_env", server.seen.first.headers["authorization"]
    end
  end

  def test_calls_the_cloud_when_no_address_is_given
    with_env("OPENSEND_API_URL" => "") do
      assert_equal "https://api.opensend.sh", OpenSend::Client.new(KEY).base_url
      assert_equal "https://api.opensend.sh", OpenSend::Client.new(KEY, base_url: "").base_url
    end
  end

  def test_what_is_passed_wins_over_the_environment
    with_env("OPENSEND_API_KEY" => "os_env", "OPENSEND_API_URL" => "https://env.example.com") do
      assert_equal "https://mail.example.com", OpenSend::Client.new(KEY, base_url: "https://mail.example.com").base_url
    end
  end

  def test_refuses_a_missing_key
    with_env("OPENSEND_API_KEY" => nil) do
      error = assert_raises(OpenSend::Error) { OpenSend::Client.new }
      assert_equal "missing_api_key", error.code
      assert_includes error.message, "OPENSEND_API_KEY"
      assert_equal "missing_api_key", code_of { OpenSend::Client.new("  ") }
    end
  end

  def test_refuses_a_key_a_header_cannot_carry_and_never_repeats_it
    ["os_live_first\nos_live_second", "os_live_key​", "os live key", "os_live_kéy", "os_live_\xff".b].each do |key|
      error = assert_raises(OpenSend::Error) { OpenSend::Client.new(key) }
      assert_equal "invalid_option", error.code
      refute_includes error.message, "os_live"
      assert_nil error.cause
    end
  end

  def test_refuses_an_address_that_is_not_https_unless_it_is_this_computer
    [
      "api.opensend.sh",
      "http://api.opensend.sh",
      "ftp://api.opensend.sh",
      "https://",
      "https://exa mple.com",
      "https://example.com:99999",
      "https://example.com:0",
      "http://localhost.example.com",
    ].each do |address|
      assert_equal "invalid_option", code_of { OpenSend::Client.new(KEY, base_url: address) }, address
    end
    [
      "http://localhost:2222",
      "http://127.0.0.1",
      "http://[::1]:8080",
      "https://mail.example.com",
      "HTTPS://Mail.Example.com/api",
    ].each do |address|
      assert_equal "", code_of { OpenSend::Client.new(KEY, base_url: address) }, address
    end
    assert_equal "https://mail.example.com", OpenSend::Client.new(KEY, base_url: "https://mail.example.com//").base_url
  end

  def test_refuses_a_timeout_that_is_not_seconds_above_zero
    [0, -1, Float::INFINITY, Float::NAN, true, "30", 2_147_484, Complex(1, 1)].each do |timeout|
      assert_equal "invalid_option", code_of { OpenSend::Client.new(KEY, timeout: timeout) }, timeout.inspect
    end
    [0.5, 30, 2_147_483.647, Rational(1, 2)].each do |timeout|
      assert_equal timeout, OpenSend::Client.new(KEY, timeout: timeout).timeout
    end
    assert_equal 30, OpenSend::Client.new(KEY).timeout
  end

  def test_refuses_a_setting_that_is_not_text
    assert_raises(TypeError) { OpenSend::Client.new(:os_key) }
    assert_raises(TypeError) { OpenSend::Client.new(KEY, base_url: URI("https://mail.example.com")) }
  end

  def test_refuses_to_start_in_a_web_page_where_anyone_could_read_the_key
    page = fake_js(window: "object", document: "object")
    worker = fake_js(window: "undefined", document: "undefined")
    with_constant(:RUBY_PLATFORM, "wasm32-wasi") do
      with_constant(:JS, page) { assert_equal "browser_refused", code_of { OpenSend::Client.new(KEY) } }
      with_constant(:JS, worker) { assert_equal "", code_of { OpenSend::Client.new(KEY) } }
    end
    with_constant(:JS, page) { assert_equal "", code_of { OpenSend::Client.new(KEY) } }
  end

  def test_never_shows_the_key
    client = OpenSend::Client.new("os_secret_value", base_url: "https://mail.example.com")
    [client.inspect, client.to_s, client.emails.inspect, client.metrics.inspect].each do |shown|
      refute_includes shown, "os_secret_value"
    end
  end
end

class RequestsTest < Minitest::Test
  include Harness::Helpers

  def test_sends_a_call_as_one_request_with_its_idempotency_key
    Harness::Server.open(Harness.json({ object: "email", id: "em_1" })) do |server|
      email = OpenSend::Client.new(KEY, base_url: server.url).emails.send(
        from: "Acme <a@example.com>",
        to: "b@example.com",
        subject: "Café",
        idempotency_key: "order-1042",
      )
      assert_equal({ object: "email", id: "em_1" }, email)
      seen = server.seen.first
      assert_equal %w[POST /v1/emails], [seen.verb, seen.path]
      assert_equal({ "from" => "Acme <a@example.com>", "to" => "b@example.com", "subject" => "Café" }, seen.json)
      assert_includes seen.body, "Café"
      assert_equal "Bearer #{KEY}", seen.headers["authorization"]
      assert_equal "application/json", seen.headers["accept"]
      assert_equal "application/json", seen.headers["content-type"]
      assert_equal "order-1042", seen.headers["idempotency-key"]
      assert_match(%r{\Aopensend-ruby/\d+\.\d+\.\d+\z}, seen.headers["user-agent"])
    end
  end

  def test_sends_no_idempotency_header_when_none_is_given
    Harness::Server.open(Harness.json({})) do |server|
      OpenSend::Client.new(KEY, base_url: server.url).emails.send(to: "b@example.com")
      refute_includes server.seen.first.headers.keys, "idempotency-key"
    end
  end

  def test_takes_keyword_arguments_a_hash_or_both
    Harness::Server.open(Harness.json({}), Harness.json({}), Harness.json({})) do |server|
      emails = OpenSend::Client.new(KEY, base_url: server.url).emails
      emails.send({ "to" => "b@example.com", subject: "Hi" })
      emails.send(to: "b@example.com", subject: "Hi")
      emails.send({ to: "a@example.com", subject: "Hi" }, to: "b@example.com")
      server.seen.each { |seen| assert_equal({ "to" => "b@example.com", "subject" => "Hi" }, seen.json) }
    end
  end

  def test_reads_by_id_with_no_query_and_no_body
    replies = Array.new(3) { Harness.json({ id: "em_1" }) }
    Harness::Server.open(*replies) do |server|
      emails = OpenSend::Client.new(KEY, base_url: server.url).emails
      emails.get("em_1")
      emails.get({ id: "em_1" })
      emails.get(id: "em_1")
      server.seen.each do |seen|
        assert_equal ["GET", "/v1/emails/em_1", ""], [seen.verb, seen.path, seen.body]
        refute_includes seen.headers.keys, "content-type"
      end
    end
  end

  def test_fills_every_path_parameter_and_encodes_it
    Harness::Server.open(Harness.json({}), Harness.json({}), Harness.json({})) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      client.audiences.leave("aud 1", contact: "ada@example.com")
      client.runs.get("run_1", automationId: "auto/1")
      client.emails.update(id: "em_1", scheduledAt: "2026-12-05T09:00:00Z")
      assert_equal "DELETE", server.seen[0].verb
      assert_equal "/v1/audiences/aud%201/contacts/ada%40example.com", server.seen[0].path
      assert_equal "/v1/automations/auto%2F1/runs/run_1", server.seen[1].path
      assert_equal ["/v1/emails/em_1", { "scheduledAt" => "2026-12-05T09:00:00Z" }],
                   [server.seen[2].path, server.seen[2].json]
    end
  end

  def test_puts_the_input_of_a_read_in_the_query_as_the_typescript_sdk_does
    Harness::Server.open(Harness.json({})) do |server|
      OpenSend::Client.new(KEY, base_url: server.url).emails.list(
        limit: 2,
        q: "a b~*",
        tags: %w[x y],
        skip: nil,
        deep: { a: 1 },
        on: true,
        ratio: 2.0,
      )
      assert_equal "/v1/emails?limit=2&q=a+b%7E*&tags=x&tags=y&deep=%7B%22a%22%3A1%7D&on=true&ratio=2",
                   server.seen.first.path
    end
  end

  def test_writes_a_number_in_a_query_as_javascript_does
    numbers = [0.1, 123.456, 0.000001, 1.5e-7, 1e21, 2.5e300, -0.0, -3.0, 7, 1e15]
    Harness::Server.open(Harness.json({})) do |server|
      OpenSend::Client.new(KEY, base_url: server.url).emails.list(n: numbers)
      written = URI.decode_www_form(server.seen.first.path.split("?", 2).last).map(&:last)
      assert_equal %w[0.1 123.456 0.000001 1.5e-7 1e+21 2.5e+300 0 -3 7 1000000000000000], written
    end
  end

  def test_sends_a_time_as_an_iso_date
    Harness::Server.open(Harness.json({})) do |server|
      at = Time.new(2026, 12, 5, 10, 0, 0, "+01:00")
      OpenSend::Client.new(KEY, base_url: server.url).emails.update("em_9", scheduledAt: at)
      assert_equal({ "scheduledAt" => "2026-12-05T09:00:00.000Z" }, server.seen.first.json)
    end
  end

  def test_refuses_an_object_in_the_place_of_the_id_when_fields_follow
    given = { "id" => "ct_01", "unsubscribed" => false, "email" => "mallory@example.net" }
    Harness::Server.open(Harness.json({})) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      error = assert_raises(OpenSend::Error) { client.contacts.update(given, firstName: "Ada") }
      assert_equal ["missing_parameter", "contacts.update needs id."], [error.code, error.message]
      assert_empty server.seen
      client.contacts.update({ id: "ct_01", firstName: "Ada" })
      client.contacts.update({ id: "ct_01", firstName: "Ada" }, idempotencyKey: "once")
      client.contacts.update("ct_01", firstName: "Ada")
      client.contacts.create({ email: "ada@example.net" }, firstName: "Ada")
      assert_equal %w[/v1/contacts/ct_01 /v1/contacts/ct_01 /v1/contacts/ct_01 /v1/contacts], server.seen.map(&:path)
      assert_equal({ "email" => "ada@example.net", "firstName" => "Ada" }, server.seen.last.json)
    end
  end

  def test_refuses_a_missing_parameter_and_a_dot_segment
    client = OpenSend::Client.new(KEY, base_url: "https://mail.example.com")
    ["", nil, {}].each do |given|
      error = assert_raises(OpenSend::Error) { client.emails.get(given) }
      assert_equal ["missing_parameter", "emails.get needs id."], [error.code, error.message]
    end
    [".", ".."].each do |given|
      error = assert_raises(OpenSend::Error) { client.api_keys.remove(given) }
      assert_equal ["missing_parameter", "api_keys.remove cannot take . or .. as id."], [error.code, error.message]
    end
  end

  def test_a_name_every_object_has_takes_an_underscore_and_printing_calls_nothing
    Harness::Server.open(Harness.json({ object: "statistics" }), Harness.json({ object: "list" })) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      assert_kind_of String, client.metrics.inspect
      assert_kind_of Array, client.methods
      assert_empty server.seen
      assert_equal({ object: "statistics" }, client.metrics.inspect_(range: "week"))
      assert_equal({ object: "list" }, client.methods_.list)
      assert_equal ["/v1/metrics/statistics?range=week", "/v1/methods"], server.seen.map(&:path)
    end
  end
end

class AnswersTest < Minitest::Test
  include Harness::Helpers

  def test_keeps_the_code_type_status_and_request_id_the_api_gave
    refusal = { error: { type: "not_found_error", code: "not_found", message: "No such email.", requestId: "req_1" } }
    Harness::Server.open(Harness.json(refusal, status: 404)) do |server|
      error = assert_raises(OpenSend::Error) { OpenSend::Client.new(KEY, base_url: server.url).emails.get("em_0") }
      assert_equal [404, "not_found", "not_found_error", "req_1", "No such email."],
                   [error.status, error.code, error.type, error.request_id, error.message]
      assert_equal "No such email.", error.to_s
      assert_nil error.cause
    end
  end

  def test_turns_any_error_answer_into_its_error_whatever_its_body
    ["null", "[]", '{"error":null}', '{"error":{"code":7,"message":["x"]}}', "oops", ""].each do |body|
      reply = Harness.reply(status: 500, body: body, headers: { "x-request-id" => "req_9" })
      Harness::Server.open(reply) do |server|
        error = assert_raises(OpenSend::Error) { OpenSend::Client.new(KEY, base_url: server.url).emails.get("em_1") }
        assert_equal ["unexpected_response", 500, "req_9"], [error.code, error.status, error.request_id], body
      end
    end
  end

  def test_follows_no_redirect_so_the_key_never_reaches_another_address
    moved = Harness.reply(status: 302, headers: { "Location" => "https://elsewhere.example/v1/emails" })
    Harness::Server.open(moved, Harness.json({})) do |server|
      error = assert_raises(OpenSend::Error) do
        OpenSend::Client.new(KEY, base_url: server.url).emails.send(to: "b@example.com")
      end
      assert_equal 1, server.seen.size
      assert_equal ["unexpected_response", 302], [error.code, error.status]
      assert_includes error.message, "redirect"
    end
  end

  def test_says_when_an_answer_is_not_json
    Harness::Server.open(Harness.reply(body: "<html>", headers: { "x-request-id" => "req_2" })) do |server|
      error = assert_raises(OpenSend::Error) { OpenSend::Client.new(KEY, base_url: server.url).emails.get("em_1") }
      assert_equal ["unexpected_response", 200, "req_2"], [error.code, error.status, error.request_id]
      refute_nil error.cause
    end
  end

  def test_answers_with_hashes_whose_keys_are_symbols
    answer = { "object" => "email", "id" => "em_1", "to" => ["a@example.com"], "tags" => [{ "name" => "x" }] }
    Harness::Server.open(Harness.json(answer)) do |server|
      email = OpenSend::Client.new(KEY, base_url: server.url).emails.get("em_1")
      assert_equal({ object: "email", id: "em_1", to: ["a@example.com"], tags: [{ name: "x" }] }, email)
    end
  end

  def test_tells_a_timeout_from_a_lost_network_and_keeps_the_cause
    Harness::Server.open(Harness.reply(delay: 0.8)) do |server|
      late = assert_raises(OpenSend::Error) do
        OpenSend::Client.new(KEY, base_url: server.url, timeout: 0.2).emails.get("em_1")
      end
      assert_equal "timeout", late.code
      refute_nil late.cause
    end
    lost = assert_raises(OpenSend::Error) { OpenSend::Client.new(KEY, base_url: Harness.closed_port).emails.get("em_1") }
    assert_equal "network_error", lost.code
    assert_nil lost.status
    refute_nil lost.cause
  end

  def test_never_tries_a_call_again
    Harness::Server.open(Harness.reply(delay: 0.5), Harness.json({})) do |server|
      assert_raises(OpenSend::Error) do
        OpenSend::Client.new(KEY, base_url: server.url, timeout: 0.2).emails.get("em_1")
      end
      sleep 0.9
      assert_equal 1, server.seen.size
    end
  end

  def test_an_error_survives_marshal
    error = OpenSend::Error.new("No.", code: "not_found", status: 404, type: "not_found_error", request_id: "req_1")
    again = Marshal.load(Marshal.dump(error))
    assert_equal ["No.", "not_found", 404, "not_found_error", "req_1"],
                 [again.message, again.code, again.status, again.type, again.request_id]
    assert_includes again.inspect, "not_found"
  end
end
