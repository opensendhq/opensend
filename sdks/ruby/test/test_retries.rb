# frozen_string_literal: true

require "minitest/autorun"
require "opensend"
require_relative "harness"

class RetriesTest < Minitest::Test
  include Harness::Helpers

  BUSY = { error: { code: "busy", message: "Busy." } }.freeze
  NOW = { "retry-after" => "0" }.freeze
  LIST = { object: "list", data: [], total: 0, hasMore: false }.freeze

  def busy(status, headers = NOW)
    Harness.json(BUSY, status: status, headers: headers)
  end

  def client_of(server, max_retries)
    OpenSend::Client.new(KEY, base_url: server.url, max_retries: max_retries)
  end

  def test_sends_a_call_once_unless_asked
    Harness::Server.open(busy(503)) do |server|
      error = assert_raises(OpenSend::Error) { OpenSend::Client.new(KEY, base_url: server.url).domains.list }
      assert_equal 503, error.status
      assert_equal 1, server.seen.size
    end
  end

  def test_tries_a_refusal_for_going_too_fast_again_after_the_wait_it_names
    Harness::Server.open(busy(429), busy(429), Harness.json(LIST)) do |server|
      assert_equal "list", client_of(server, 2).domains.list[:object]
      assert_equal %w[GET GET GET], server.seen.map(&:verb)
    end
  end

  def test_gives_up_after_the_last_try_with_the_wait_the_api_named
    Harness::Server.open(busy(429), busy(429), busy(429)) do |server|
      error = assert_raises(OpenSend::Error) { client_of(server, 2).domains.list }
      assert_equal [429, 0, 3], [error.status, error.retry_after, server.seen.size]
    end
  end

  def test_never_tries_a_write_again_after_a_server_error_without_an_idempotency_key
    Harness::Server.open(busy(500)) do |server|
      error = assert_raises(OpenSend::Error) { client_of(server, 3).domains.create(name: "mail.example.com") }
      assert_equal [500, 1], [error.status, server.seen.size]
    end
  end

  def test_tries_a_write_with_an_idempotency_key_again
    Harness::Server.open(busy(500), Harness.json({ id: "em_1" })) do |server|
      client_of(server, 3).emails.send({ to: "b@example.com" }, idempotency_key: "order-1")
      assert_equal %w[POST POST], server.seen.map(&:verb)
      assert_equal ["order-1", "order-1"], server.seen.map { |seen| seen.headers["idempotency-key"] }
    end
    Harness::Server.open(busy(502), Harness.json({ id: "em_1" })) do |server|
      client_of(server, 1).emails.send(to: "b@example.com", idempotencyKey: "order-2")
      assert_equal %w[POST POST], server.seen.map(&:verb)
    end
  end

  def test_reads_retry_after_as_seconds_or_as_a_date
    later = (Time.now + 3600).httpdate
    Harness::Server.open(busy(429, "retry-after" => later), busy(503, "retry-after" => "Wed, 21 Oct 2015 07:28:00 GMT")) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      first = assert_raises(OpenSend::Error) { client.domains.list }
      assert_includes 3500..3600, first.retry_after
      second = assert_raises(OpenSend::Error) { client.domains.list }
      assert_equal 0, second.retry_after
    end
    Harness::Server.open(busy(500, {})) do |server|
      assert_nil assert_raises(OpenSend::Error) { client_of(server, 0).domains.list }.retry_after
    end
  end

  def test_refuses_a_number_of_tries_outside_zero_to_ten
    [-1, 11, 1.5, "2", true].each do |given|
      assert_equal "invalid_option", code_of { OpenSend::Client.new(KEY, max_retries: given) }, given.inspect
    end
    assert_equal [0, 10, 0], [0, 10, nil].map { |given| OpenSend::Client.new(KEY, max_retries: given).max_retries }
  end
end
