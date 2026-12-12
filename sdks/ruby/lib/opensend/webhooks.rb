# frozen_string_literal: true

require "json"
require "openssl"

module OpenSend
  SIGNATURE_TIME = "t"
  SIGNATURE_VERSION = "v1"
  SIGNATURE_PART = ","
  SIGNATURE_PAIR = "="
  SIGNATURE_DIGEST = "SHA256"
  INVALID_TOLERANCE = "Give tolerance_seconds as a number of 0 or more, and now as a Time or a number of seconds."

  private_constant(
    :SIGNATURE_TIME,
    :SIGNATURE_VERSION,
    :SIGNATURE_PART,
    :SIGNATURE_PAIR,
    :SIGNATURE_DIGEST,
    :INVALID_TOLERANCE,
  )

  def self.verify_webhook(payload:, signature:, secret:, tolerance_seconds: TOLERANCE_SECONDS, now: nil)
    moment = now.is_a?(Time) ? now.to_f : now
    moment = Time.now.to_f if moment.nil?
    unless finite_number?(tolerance_seconds) && tolerance_seconds >= 0 && finite_number?(moment)
      raise Error.new(INVALID_TOLERANCE, code: INVALID_OPTION_CODE)
    end

    parts = signature.to_s.split(SIGNATURE_PART).map { |part| part.strip.split(SIGNATURE_PAIR, -1) }
    seconds = parts.find { |name, _| name == SIGNATURE_TIME }&.at(1) || ""
    given = parts.filter_map { |name, value| value if name == SIGNATURE_VERSION && !value.to_s.empty? }
    at = Float(seconds, exception: false)
    raise refused_webhook(SIGNATURE_MISSING_MESSAGE) if seconds.empty? || at.nil? || !at.finite? || given.empty?
    raise refused_webhook(SIGNATURE_OLD_MESSAGE) if (moment - at).abs > tolerance_seconds
    raise refused_webhook(NO_SECRET_MESSAGE) if secret.to_s.empty?

    body = payload.to_s.b
    expected = OpenSSL::HMAC.hexdigest(SIGNATURE_DIGEST, secret.to_s.b, "#{seconds}.".b + body)
    raise refused_webhook(SIGNATURE_WRONG_MESSAGE) unless given.any? { |value| OpenSSL.secure_compare(value, expected) }

    event = webhook_event(body)
    raise refused_webhook(SIGNATURE_BODY_MESSAGE) unless event

    event
  end

  def self.finite_number?(value)
    value.is_a?(Numeric) && value.real? && value.finite?
  end

  def self.refused_webhook(message)
    Error.new(message, code: INVALID_SIGNATURE_CODE)
  end

  def self.webhook_event(body)
    event = JSON.parse(body.dup.force_encoding(Encoding::UTF_8), symbolize_names: true)
    event.is_a?(Hash) && event[:id].is_a?(String) && event[:type].is_a?(String) ? event : nil
  rescue JSON::ParserError, EncodingError
    nil
  end

  private_class_method :finite_number?, :refused_webhook, :webhook_event
end
