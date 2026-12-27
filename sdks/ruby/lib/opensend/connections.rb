# frozen_string_literal: true

require "net/http"
require "openssl"

module OpenSend
  class Connections
    HTTPS = "https"
    KEPT_SECONDS = 30
    KEPT_MAX = 10
    OF_A_RACTOR = :opensend_connections
    Kept = Struct.new(:way, :since, :http)

    private_constant :HTTPS, :KEPT_SECONDS, :KEPT_MAX, :OF_A_RACTOR, :Kept

    def self.here
      return CONNECTIONS if !defined?(Ractor) || Ractor.current == Ractor.main

      Ractor.current[OF_A_RACTOR] ||= new
    end

    def initialize
      @lock = Mutex.new
      @process = Process.pid
      @kept = []
    end

    def with(uri, timeout)
      http = take(uri, timeout)
      finished = false
      begin
        answer = yield http
        finished = true
        answer
      ensure
        finished && idle?(http) ? keep(uri, http) : close(http)
      end
    end

    private

    def take(uri, timeout)
      loop do
        held = newest(way_to(uri))
        return within(opened(uri), timeout).start if held.nil?
        return within(held.http, timeout) if fresh?(held) && idle?(held.http)

        close(held.http)
      end
    end

    def newest(way)
      @lock.synchronize do
        index = of_this_process.rindex { |held| held.way == way }
        index && @kept.delete_at(index)
      end
    end

    def keep(uri, http)
      given_up = []
      @lock.synchronize do
        of_this_process << Kept.new(way_to(uri), clock, http)
        given_up << @kept.shift while @kept.any? && (@kept.length > KEPT_MAX || !fresh?(@kept.first))
      end
      given_up.each { |held| close(held.http) }
    end

    def of_this_process
      return @kept if @process == Process.pid

      @process = Process.pid
      @kept = []
    end

    def way_to(uri)
      [Net::HTTP, uri.scheme, uri.hostname, uri.port]
    end

    def opened(uri)
      http = Net::HTTP.new(uri.hostname, uri.port)
      http.use_ssl = uri.scheme == HTTPS
      http.max_retries = 0
      http.keep_alive_timeout = KEPT_SECONDS
      http
    end

    def within(http, timeout)
      http.open_timeout = timeout
      http.read_timeout = timeout
      http.write_timeout = timeout
      http
    end

    def fresh?(held)
      clock - held.since < KEPT_SECONDS
    end

    def idle?(http)
      socket = http.instance_variable_get(:@socket)
      return false if !socket.respond_to?(:io) || socket.closed? || !socket.io.respond_to?(:to_io)

      !socket.io.to_io.wait_readable(0)
    rescue IOError, SystemCallError
      false
    end

    def close(http)
      http.finish if http.started?
    rescue IOError, SystemCallError, OpenSSL::SSL::SSLError
      nil
    end

    def clock
      Process.clock_gettime(Process::CLOCK_MONOTONIC)
    end
  end

  CONNECTIONS = Connections.new

  private_constant :Connections, :CONNECTIONS
end
