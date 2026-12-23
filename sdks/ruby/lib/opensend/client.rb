# frozen_string_literal: true

require "json"
require "net/http"
require "openssl"
require "time"
require "uri"
require "zlib"

module OpenSend
  class Client
    KEY_PATTERN = /\A[\x21-\x7e]+\z/
    PATH_PARAM = /:([A-Za-z][A-Za-z0-9]*)/
    UNSAFE = /[\x00-\x20\x7f]/
    TRAILING_SLASHES = %r{/+\z}
    SEGMENT_UNSAFE = %r{[^A-Za-z0-9\-_.!~*'()]}n
    SECONDS = /\A[0-9]+\z/
    LEADING_ZEROS = /\A0*/
    TRAILING_ZEROS = /0+\z/
    LOOPBACK = %w[localhost 127.0.0.1 ::1].freeze
    BODY_VERBS = %w[POST PATCH PUT].freeze
    REDIRECTS = [301, 302, 303, 307, 308].freeze
    DOT_SEGMENTS = %w[. ..].freeze
    BROWSER_GLOBALS = %w[window document].freeze
    HTTPS = "https"
    HTTP = "http"
    JSON_TYPE = "application/json"
    ID = "id"
    ID_PARAM = ":id"
    IDEMPOTENCY_FIELD = "idempotencyKey"
    WASM = "wasm"
    UNDEFINED = "undefined"
    TIME_FORMAT = "%Y-%m-%dT%H:%M:%S.%LZ"
    TIMEOUT_MAX = 2_147_483.647
    PORTS = (1..65_535)
    SUCCESS = (200..299)
    PLAIN_DIGITS = 21
    SMALL_POWER = -6
    NETWORK_ERRORS = [
      SocketError,
      SystemCallError,
      IOError,
      OpenSSL::SSL::SSLError,
      Net::ProtocolError,
      Net::HTTPHeaderSyntaxError,
      Zlib::Error,
    ].freeze
    MISSING_KEY = "Give an API key: #{NAME}::Client.new(key), or set #{KEY_ENV}.".freeze
    INVALID_TIMEOUT = "Give timeout as a number of seconds, above 0 and up to 2147483.647."
    INVALID_RETRIES = "Give max_retries as a whole number from 0 to #{RETRIES_MAX}.".freeze
    REDIRECTED = "The API answered with a redirect, which the client does not follow, so the key " \
                 "never goes to another address. Check base_url or #{URL_ENV}.".freeze

    private_constant(
      :KEY_PATTERN,
      :PATH_PARAM,
      :UNSAFE,
      :TRAILING_SLASHES,
      :SEGMENT_UNSAFE,
      :SECONDS,
      :LEADING_ZEROS,
      :TRAILING_ZEROS,
      :LOOPBACK,
      :BODY_VERBS,
      :REDIRECTS,
      :DOT_SEGMENTS,
      :BROWSER_GLOBALS,
      :HTTPS,
      :HTTP,
      :JSON_TYPE,
      :ID,
      :ID_PARAM,
      :IDEMPOTENCY_FIELD,
      :WASM,
      :UNDEFINED,
      :TIME_FORMAT,
      :TIMEOUT_MAX,
      :PORTS,
      :SUCCESS,
      :PLAIN_DIGITS,
      :SMALL_POWER,
      :NETWORK_ERRORS,
      :MISSING_KEY,
      :INVALID_TIMEOUT,
      :INVALID_RETRIES,
      :REDIRECTED,
    )

    attr_reader :base_url, :timeout, :max_retries

    def initialize(api_key = nil, base_url: nil, timeout: nil, max_retries: nil)
      raise Error.new(BROWSER_MESSAGE, code: BROWSER_CODE) if in_browser?

      key = setting(api_key.nil? ? ENV.fetch(KEY_ENV, "") : api_key, "api_key")
      raise Error.new(MISSING_KEY, code: MISSING_KEY_CODE) if key.empty?
      raise invalid(INVALID_KEY_MESSAGE) unless key.valid_encoding? && KEY_PATTERN.match?(key)

      given = setting(base_url.nil? ? ENV.fetch(URL_ENV, "") : base_url, "base_url")
      @base_url = address(given.sub(TRAILING_SLASHES, ""))
      @timeout = seconds(timeout)
      @max_retries = retries(max_retries)
      @api_key = key
    end

    def inspect
      "#<#{self.class.name} base_url=#{@base_url.inspect}>"
    end

    private

    def in_browser?
      return false unless RUBY_PLATFORM.include?(WASM) && defined?(::JS) && ::JS.respond_to?(:global)

      BROWSER_GLOBALS.all? { |name| ::JS.global[name].typeof != UNDEFINED }
    rescue StandardError
      false
    end

    def invalid(message)
      Error.new(message, code: INVALID_OPTION_CODE)
    end

    def setting(value, name)
      raise TypeError, "#{name} must be a String, not #{value.class}" unless value.is_a?(String)

      value.valid_encoding? ? value.strip : value
    end

    def address(given)
      return DEFAULT_URL if given.empty?
      raise invalid(INVALID_ADDRESS_MESSAGE) if !given.valid_encoding? || UNSAFE.match?(given)

      uri = URI.parse(given)
      host = uri.hostname.to_s
      secure = uri.scheme == HTTPS || (uri.scheme == HTTP && LOOPBACK.include?(host))
      raise invalid(INVALID_ADDRESS_MESSAGE) unless secure && !host.empty? && PORTS.cover?(uri.port)

      given
    rescue URI::InvalidURIError
      raise invalid(INVALID_ADDRESS_MESSAGE), cause: nil
    end

    def seconds(value)
      return TIMEOUT_SECONDS if value.nil?

      valid = value.is_a?(Numeric) && value.real? && value.finite? && value.positive? && value <= TIMEOUT_MAX
      raise invalid(INVALID_TIMEOUT) unless valid

      value
    end

    def retries(value)
      return 0 if value.nil?
      raise invalid(INVALID_RETRIES) unless value.is_a?(Integer) && value.between?(0, RETRIES_MAX)

      value
    end

    def transmit(name, verb, path, id, params, fields, idempotency_key = nil)
      Paging.listed(name)
      target, body = request_of(name, verb, path, id, params, fields)
      uri = URI.parse("#{@base_url}#{target}")
      keyed = !idempotency_key.to_s.empty? || keyed?(id, params, fields)
      attempt = 0
      begin
        request = Net::HTTPGenericRequest.new(verb, !body.nil?, true, uri.request_uri, headers_of(body, idempotency_key))
        request.body = body unless body.nil?
        answered(*exchange(uri, request))
      rescue Error => e
        raise if attempt >= @max_retries || !retryable?(e, verb, keyed)

        sleep(wait_of(e, attempt))
        attempt += 1
        retry
      end
    end

    def keyed?(*given)
      given.any? do |held|
        next false unless held.is_a?(Hash)

        key = held[IDEMPOTENCY_FIELD] || held[IDEMPOTENCY_FIELD.to_sym]
        key.is_a?(String) && !key.empty?
      end
    end

    def retryable?(error, verb, keyed)
      return true if error.status == RATE_LIMITED
      return false unless SAFE_VERBS.include?(verb) || keyed
      return [NETWORK_CODE, TIMEOUT_CODE].include?(error.code) if error.status.nil?

      RETRY_STATUSES.include?(error.status)
    end

    def wait_of(error, attempt)
      return [error.retry_after, RETRY_WAIT_MAX_SECONDS].min.to_f unless error.retry_after.nil?

      grown = [RETRY_BASE_SECONDS * (2**attempt), RETRY_WAIT_MAX_SECONDS].min
      (grown / 2.0) + (rand * (grown / 2.0))
    end

    def retry_after_of(answer)
      given = answer[RETRY_AFTER_HEADER].to_s.strip
      return given.to_i if SECONDS.match?(given)

      [(Time.httpdate(given) - Time.now).ceil, 0].max
    rescue ArgumentError
      nil
    end

    def request_of(name, verb, path, id, params, fields)
      if id.is_a?(Hash) && params.nil? && !beside_id?(path, fields)
        params = id
        id = nil
      end
      input = {}
      Hash.try_convert(params)&.each { |key, value| input[key.to_s] = value }
      fields&.each { |key, value| input[key.to_s] = value }
      input[ID] = id if id.is_a?(String)
      target = path.gsub(PATH_PARAM) { segment(name, Regexp.last_match(1), input) }
      return [target, JSON.generate(jsonable(input))] if BODY_VERBS.include?(verb)

      ["#{target}#{query(input)}", nil]
    end

    def beside_id?(path, fields)
      return false unless path.include?(ID_PARAM)

      fields.to_h.any? { |key, _value| key.to_s != IDEMPOTENCY_FIELD }
    end

    def segment(name, param, input)
      value = input[param]
      raise Error.new("#{name} needs #{param}.", code: MISSING_PARAMETER_CODE) if value.nil? || value == ""

      text = text_of(value)
      if DOT_SEGMENTS.include?(text)
        raise Error.new("#{name} cannot take . or .. as #{param}.", code: MISSING_PARAMETER_CODE)
      end

      input.delete(param)
      text.b.gsub(SEGMENT_UNSAFE) { |byte| Kernel.format("%%%02X", byte.ord) }
    end

    def query(input)
      pairs = []
      input.each do |name, value|
        next if value.nil?

        if value.is_a?(Array)
          value.each { |item| pairs << [name, text_of(item)] }
        else
          pairs << [name, text_of(value)]
        end
      end
      pairs.empty? ? "" : "?#{URI.encode_www_form(pairs)}"
    end

    def text_of(value)
      case value
      when String then value
      when nil then "null"
      when Float then number_text(value)
      when Time then moment(value)
      when Hash, Array then JSON.generate(jsonable(value))
      else value.to_s
      end
    end

    def number_text(value)
      return "NaN" if value.nan?
      return value.positive? ? "Infinity" : "-Infinity" if value.infinite?
      return value.to_i.to_s if value == value.truncate && value.abs < 10**PLAIN_DIGITS

      digits, power = decimal(value.abs)
      "#{value.negative? ? "-" : ""}#{written(digits, power)}"
    end

    def decimal(value)
      mantissa, exponent = value.to_s.split("e")
      whole, fraction = mantissa.split(".")
      digits = "#{whole}#{fraction}"
      lead = digits[LEADING_ZEROS].length
      [digits[lead..].sub(TRAILING_ZEROS, ""), whole.length + exponent.to_i - lead]
    end

    def written(digits, power)
      size = digits.length
      return "#{digits}#{"0" * (power - size)}" if size <= power && power <= PLAIN_DIGITS
      return "#{digits[0, power]}.#{digits[power..]}" if power.positive? && power <= PLAIN_DIGITS
      return "0.#{"0" * -power}#{digits}" if power > SMALL_POWER && power <= 0

      head = size == 1 ? digits : "#{digits[0]}.#{digits[1..]}"
      "#{head}e#{power.positive? ? "+" : "-"}#{(power - 1).abs}"
    end

    def jsonable(value)
      case value
      when Hash then value.to_h { |key, item| [key.to_s, jsonable(item)] }
      when Array then value.map { |item| jsonable(item) }
      when Time then moment(value)
      else value
      end
    end

    def moment(time)
      time.getutc.strftime(TIME_FORMAT)
    end

    def headers_of(body, idempotency_key)
      headers = { "Authorization" => "Bearer #{@api_key}", "Accept" => JSON_TYPE, "User-Agent" => AGENT }
      headers["Content-Type"] = JSON_TYPE unless body.nil?
      key = idempotency_key.to_s
      headers[IDEMPOTENCY_HEADER] = key unless key.empty?
      headers
    end

    def connection(uri)
      http = Net::HTTP.new(uri.hostname, uri.port)
      http.use_ssl = uri.scheme == HTTPS
      http.open_timeout = @timeout
      http.read_timeout = @timeout
      http.write_timeout = @timeout
      http.max_retries = 0
      http
    end

    def clock
      Process.clock_gettime(Process::CLOCK_MONOTONIC)
    end

    def read(response, deadline)
      buffer = String.new
      response.read_body do |chunk|
        raise Timeout::Error if clock > deadline

        buffer << chunk
      end
      buffer.force_encoding(Encoding::UTF_8)
    end

    def exchange(uri, request)
      deadline = clock + @timeout
      answer = nil
      text = nil
      connection(uri).start do |http|
        http.request(request) do |response|
          answer = response
          text = read(response, deadline)
        end
      end
      [answer, text]
    rescue Timeout::Error
      raise Error.new(TIMEOUT_MESSAGE, code: TIMEOUT_CODE)
    rescue *NETWORK_ERRORS
      raise Error.new(NETWORK_MESSAGE, code: NETWORK_CODE) if answer.nil?

      raise Error.new(
        UNEXPECTED_MESSAGE,
        code: UNEXPECTED_CODE,
        status: answer.code.to_i,
        request_id: answer[REQUEST_ID_HEADER],
      )
    end

    def answered(answer, text)
      status = answer.code.to_i
      request_id = answer[REQUEST_ID_HEADER]
      if REDIRECTS.include?(status)
        raise Error.new(REDIRECTED, code: UNEXPECTED_CODE, status: status, request_id: request_id)
      end
      raise refusal(text, status, request_id, retry_after_of(answer)) unless SUCCESS.cover?(status)

      JSON.parse(text, symbolize_names: true)
    rescue JSON::ParserError, EncodingError
      raise Error.new(UNEXPECTED_MESSAGE, code: UNEXPECTED_CODE, status: status, request_id: request_id)
    end

    def refusal(text, status, request_id, retry_after)
      parsed = parsed_or_nil(text)
      error = parsed.is_a?(Hash) ? parsed["error"] : nil
      detail = error.is_a?(Hash) ? error : {}
      Error.new(
        textual(detail["message"]) || UNEXPECTED_MESSAGE,
        code: textual(detail["code"]) || UNEXPECTED_CODE,
        status: status,
        type: textual(detail["type"]),
        request_id: textual(detail["requestId"]) || request_id,
        retry_after: retry_after,
      )
    end

    def parsed_or_nil(text)
      JSON.parse(text)
    rescue JSON::ParserError, EncodingError
      nil
    end

    def textual(value)
      value.is_a?(String) && !value.empty? ? value : nil
    end
  end

  class Resource
    def initialize(client)
      @client = client
    end

    def inspect
      "#<#{self.class.name} of #{@client.inspect}>"
    end

    private

    def transmit(name, verb, path, id, params, fields, idempotency_key = nil)
      @client.__send__(:transmit, name, verb, path, id, params, fields, idempotency_key)
    end
  end
end
