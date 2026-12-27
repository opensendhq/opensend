# frozen_string_literal: true

require "minitest/autorun"
require "opensend"
require "rbconfig"
require_relative "harness"

class ConnectionsTest < Minitest::Test
  include Harness::Helpers

  LIB = File.expand_path("../lib", __dir__)
  MAIL = { from: "a@example.com", to: "b@example.com", subject: "Hi" }.freeze
  CALLS = {
    "a read" => ->(client) { client.emails.get("em_1") },
    "a send" => ->(client) { client.emails.send(MAIL) },
    "a send with a key" => ->(client) { client.emails.send(MAIL, idempotency_key: "once") },
    "a removal" => ->(client) { client.webhooks.remove("wh_1") },
  }.freeze

  def test_every_client_shares_one_connection
    keep_alive do |server|
      3.times do
        client = OpenSend::Client.new(KEY, base_url: server.url)
        CALLS.each_value { |call| call.call(client) }
      end
      assert_equal [12, 1], [server.requests.length, server.connections]
    end
  end

  def test_a_call_on_a_connection_that_drops_is_never_sent_again
    CALLS.each do |name, call|
      keep_alive(answered: 1) do |server|
        client = OpenSend::Client.new(KEY, base_url: server.url)
        client.workspace.get
        assert_equal "network_error", code_of { call.call(client) }, name
        assert_equal [2, 1], [server.requests.length, server.connections], name
      end
    end
  end

  def test_a_connection_the_server_closed_is_not_used_again
    keep_alive(per_connection: 1) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      CALLS.each_value do |call|
        call.call(client)
        sleep(0.02)
      end
      assert_equal [4, 4], [server.requests.length, server.connections]
    end
  end

  def test_a_connection_the_server_reset_is_not_used_again
    keep_alive(per_connection: 1, reset: true) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      CALLS.each_value do |call|
        call.call(client)
        sleep(0.02)
      end
      assert_equal [4, 4], [server.requests.length, server.connections]
    end
  end

  def test_a_connection_is_not_used_after_its_time
    keep_alive do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      client.workspace.get
      kept.each { |held| held.since -= 31 }
      client.workspace.get
      assert_equal 2, server.connections
    end
  end

  def test_threads_get_their_own_answers_and_never_share_a_connection
    keep_alive do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      wrong = Queue.new
      threads = Array.new(16) do |thread|
        Thread.new do
          40.times do |number|
            asked = "em_#{thread}_#{number}"
            answer = client.emails.get(asked)
            wrong << [asked, answer] unless answer == { path: "/v1/emails/#{asked}" }
          end
        end
      end
      threads.each(&:join)
      assert_equal [0, 640], [wrong.length, server.requests.length]
      assert_operator server.connections, :<=, 160
      assert_operator kept.length, :<=, 10
    end
  end

  def test_a_call_that_was_cut_short_gives_its_connection_up
    Harness::Server.open(Harness.reply(delay: 0.4)) do |server|
      kept.clear
      client = OpenSend::Client.new(KEY, base_url: server.url)
      assert_raises(Timeout::ExitException, Timeout::Error) { Timeout.timeout(0.1) { client.workspace.get } }
      assert_empty kept
    end
  end

  def test_a_class_put_in_the_place_of_the_connections_gets_every_call
    keep_alive do |server|
      asked = []
      watched = Class.new(Net::HTTP) do
        define_method(:request) do |given, *rest, &block|
          asked << given.path
          super(given, *rest, &block)
        end
      end
      client = OpenSend::Client.new(KEY, base_url: server.url)
      client.emails.get("before")
      original = Net.__send__(:remove_const, :HTTP)
      begin
        Net.const_set(:HTTP, watched)
        client.emails.get("em_1")
        client.emails.get("em_2")
      ensure
        Net.__send__(:remove_const, :HTTP)
        Net.const_set(:HTTP, original)
      end
      client.emails.get("after")
      assert_equal ["/v1/emails/em_1", "/v1/emails/em_2"], asked
      assert_equal [4, 2], [server.requests.length, server.connections]
    end
  end

  def test_a_stub_with_no_real_connection_answers_every_call
    stubbed = Class.new(Net::HTTP) do
      def start
        @started = true
        @socket = Struct.new(:io) { def closed? = false }.new(Object.new)
        self
      end

      def request(_given)
        answer = Net::HTTPOK.new("1.1", "200", "OK")
        answer.define_singleton_method(:read_body) { |&taken| taken.call('{"id":"em_1"}'.dup) }
        yield answer
      end

      def finish = @started = false
    end
    original = Net.__send__(:remove_const, :HTTP)
    Net.const_set(:HTTP, stubbed)
    client = OpenSend::Client.new(KEY)
    3.times { assert_equal "em_1", client.emails.get("em_1")[:id] }
  ensure
    Net.__send__(:remove_const, :HTTP)
    Net.const_set(:HTTP, original)
  end

  def test_a_ractor_opens_a_connection_of_its_own
    skip("needs Ractor") unless defined?(Ractor)

    script = <<~RUBY
      require "opensend"
      Warning[:experimental] = false
      OpenSend::Client.new("os_key", base_url: ARGV.first).emails.get("before")
      apart = Ractor.new(ARGV.first) do |address|
        client = OpenSend::Client.new("os_key", base_url: address)
        2.times { client.emails.get("apart") }
      end
      apart.respond_to?(:value) ? apart.value : apart.take
    RUBY
    keep_alive do |server|
      assert system(RbConfig.ruby, "-I", LIB, "-e", script, server.url)
      assert_equal %w[/v1/emails/before /v1/emails/apart /v1/emails/apart], server.requests
      assert_equal 2, server.connections
    end
  end

  def test_a_forked_process_opens_a_connection_of_its_own
    skip("needs fork") unless Process.respond_to?(:fork)

    script = <<~RUBY
      require "opensend"
      client = OpenSend::Client.new("os_key", base_url: ARGV.first)
      client.emails.get("before")
      child = fork { client.emails.get("child") }
      Process.wait(child)
      exit(1) unless $?.success?
      client.emails.get("after")
    RUBY
    keep_alive do |server|
      assert system(RbConfig.ruby, "-I", LIB, "-e", script, server.url)
      assert_equal %w[/v1/emails/before /v1/emails/child /v1/emails/after], server.requests
      assert_equal 2, server.connections
    end
  end

  private

  def kept
    OpenSend.module_eval("CONNECTIONS", __FILE__, __LINE__).instance_variable_get(:@kept)
  end

  def keep_alive(**options)
    server = Harness::KeepAlive.new(**options)
    yield server
  ensure
    server&.close
  end
end
