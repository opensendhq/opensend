# frozen_string_literal: true

require "json"
require "socket"

module Harness
  Reply = Struct.new(:status, :body, :headers, :delay, keyword_init: true)

  Seen = Struct.new(:verb, :path, :headers, :body) do
    def json
      JSON.parse(body)
    end
  end

  def self.reply(status: 200, body: "{}", headers: {}, delay: 0)
    Reply.new(status: status, body: body, headers: headers, delay: delay)
  end

  def self.json(value, status: 200, headers: {})
    reply(status: status, body: JSON.generate(value), headers: headers)
  end

  def self.closed_port
    probe = TCPServer.new("127.0.0.1", 0)
    port = probe.addr[1]
    probe.close
    "http://127.0.0.1:#{port}"
  end

  class Server
    attr_reader :seen

    def self.open(*replies)
      server = new(*replies)
      yield server
    ensure
      server&.close
    end

    def initialize(*replies)
      @replies = replies
      @seen = []
      @listener = TCPServer.new("127.0.0.1", 0)
      @thread = Thread.new { serve }
    end

    def url
      "http://127.0.0.1:#{@listener.addr[1]}"
    end

    def close
      @listener.close
      @thread.join(3)
    end

    private

    def serve
      loop do
        socket = @listener.accept
        answer(socket)
      rescue IOError, SystemCallError
        break if @listener.closed?
      ensure
        socket&.close
      end
    end

    def answer(socket)
      line = socket.gets
      return if line.nil?

      verb, path = line.split(" ")
      headers = {}
      while (header = socket.gets) && header != "\r\n"
        name, value = header.split(":", 2)
        headers[name.downcase] = value.to_s.strip
      end
      length = headers["content-length"].to_i
      body = length.positive? ? socket.read(length) : +""
      @seen << Seen.new(verb, path, headers, body.force_encoding(Encoding::UTF_8))
      reply = @replies.shift || Harness.json({})
      sleep(reply.delay) if reply.delay.positive?
      extra = reply.headers.map { |name, value| "#{name}: #{value}\r\n" }.join
      socket.write(
        "HTTP/1.1 #{reply.status} Reply\r\n#{extra}Content-Length: #{reply.body.bytesize}\r\n" \
        "Connection: close\r\n\r\n",
      )
      socket.write(reply.body)
    end
  end

  class KeepAlive
    attr_reader :requests, :connections

    def initialize(answered: 1_000_000, per_connection: 1_000_000, reset: false)
      @answered = answered
      @per_connection = per_connection
      @reset = reset
      @requests = []
      @connections = 0
      @lock = Mutex.new
      @listener = TCPServer.new("127.0.0.1", 0)
      @thread = Thread.new { accept }
    end

    def url
      "http://127.0.0.1:#{@listener.addr[1]}"
    end

    def close
      @listener.close
      @thread.join(3)
    end

    private

    def accept
      loop do
        socket = @listener.accept
        @lock.synchronize { @connections += 1 }
        Thread.new { serve(socket) }
      end
    rescue IOError, SystemCallError
      nil
    end

    def serve(socket)
      @per_connection.times { break unless answer(socket) }
      socket.setsockopt(Socket::SOL_SOCKET, Socket::SO_LINGER, [1, 0].pack("ii")) if @reset
    rescue IOError, SystemCallError
      nil
    ensure
      socket.close
    end

    def answer(socket)
      line = socket.gets
      return false if line.nil?

      length = 0
      while (header = socket.gets) && header != "\r\n"
        name, value = header.split(":", 2)
        length = value.to_i if name.casecmp?("content-length")
      end
      socket.read(length) if length.positive?
      path = line.split(" ")[1]
      return false if @lock.synchronize { (@requests << path).length } > @answered

      body = JSON.generate({ path: path })
      socket.write("HTTP/1.1 200 OK\r\nContent-Length: #{body.bytesize}\r\n\r\n#{body}")
      true
    end
  end

  module Helpers
    KEY = "os_test_key"

    def code_of
      yield
      ""
    rescue OpenSend::Error => error
      error.code
    end

    def with_env(values)
      saved = values.keys.to_h { |name| [name, ENV.fetch(name, nil)] }
      values.each { |name, value| ENV[name] = value }
      yield
    ensure
      saved&.each { |name, value| ENV[name] = value }
    end

    def with_constant(name, value)
      had = Object.const_defined?(name, false)
      saved = Object.const_get(name) if had
      Object.__send__(:remove_const, name) if had
      Object.const_set(name, value)
      yield
    ensure
      Object.__send__(:remove_const, name) if Object.const_defined?(name, false)
      Object.const_set(name, saved) if had
    end

    def fake_js(window:, document:)
      kind = Struct.new(:typeof)
      global = { "window" => kind.new(window), "document" => kind.new(document) }
      Module.new.tap { |js| js.define_singleton_method(:global) { global } }
    end
  end
end
