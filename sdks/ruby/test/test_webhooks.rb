# frozen_string_literal: true

require "minitest/autorun"
require "opensend"

class WebhooksTest < Minitest::Test
  SECRET = "whsec_a_signing_secret"
  EVENT = {
    id: "evt_1",
    type: "email.delivered",
    createdAt: "2026-11-26T10:00:00.000Z",
    data: { emailId: "em_1", subject: "Café" },
  }.freeze
  PAYLOAD = JSON.generate(EVENT)

  def signed(payload, secret: SECRET, at: Time.now.to_i)
    "t=#{at},v1=#{OpenSSL::HMAC.hexdigest("SHA256", secret, "#{at}.#{payload}")}"
  end

  def refusal(**given)
    OpenSend.verify_webhook(payload: PAYLOAD, signature: signed(PAYLOAD), secret: SECRET, **given)
    "accepted"
  rescue OpenSend::Error => error
    "#{error.code}: #{error.message}"
  end

  def test_returns_the_event_of_a_delivery_the_api_signed
    assert_equal EVENT, OpenSend.verify_webhook(payload: PAYLOAD, signature: signed(PAYLOAD), secret: SECRET)
    assert_equal EVENT, OpenSend.verify_webhook(payload: PAYLOAD.b, signature: signed(PAYLOAD), secret: SECRET.b)
    assert_equal "opensend-signature", OpenSend::SIGNATURE_HEADER
  end

  def test_takes_any_one_of_several_signatures
    time, right = signed(PAYLOAD).split(",")
    event = OpenSend.verify_webhook(payload: PAYLOAD, signature: "#{time},v1=00ff,#{right}", secret: SECRET)
    assert_equal "evt_1", event[:id]
  end

  def test_refuses_a_changed_body_a_wrong_secret_and_an_old_delivery
    now = Time.now.to_f
    assert_includes refusal(payload: PAYLOAD.sub("em_1", "em_2")), "does not match"
    assert_includes refusal(secret: "whsec_another"), "invalid_signature"
    assert_includes refusal(now: now + 3600), "too old"
    assert_equal "accepted", refusal(now: now + 3600, tolerance_seconds: 7200)
  end

  def test_takes_the_clock_as_a_time_or_as_seconds
    at = Time.now.to_i - 10
    signature = signed(PAYLOAD, at: at)
    assert_equal "accepted", refusal(signature: signature, now: Time.at(at))
    assert_equal "accepted", refusal(signature: signature, now: at)
    assert_includes refusal(signature: signature, now: Time.at(at + 3600)), "too old"
  end

  def test_refuses_a_missing_or_unreadable_signature
    assert_includes refusal(signature: nil), "no signature"
    assert_includes refusal(signature: "t=abc,v1=00"), "no signature"
    assert_includes refusal(signature: "t=#{Time.now.to_i}"), "no signature"
    assert_includes refusal(signature: "t=#{Time.now.to_i},v1="), "no signature"
  end

  def test_says_a_webhook_cannot_be_checked_without_its_secret
    [nil, ""].each do |secret|
      checked = refusal(secret: secret)
      assert checked.start_with?("invalid_signature"), checked
      assert_includes checked, "signing secret"
    end
  end

  def test_refuses_a_body_that_is_not_an_event
    assert_includes refusal(payload: "[]", signature: signed("[]")), "not the JSON of an event"
    assert_includes refusal(payload: "{", signature: signed("{")), "not the JSON of an event"
    assert_includes refusal(payload: "\xff".b, signature: signed("\xff".b)), "not the JSON of an event"
  end

  def test_refuses_a_tolerance_or_a_clock_that_would_turn_the_age_check_off
    [
      { tolerance_seconds: Float::NAN },
      { tolerance_seconds: -1 },
      { tolerance_seconds: true },
      { tolerance_seconds: "300" },
      { now: Float::NAN },
      { now: "now" },
    ].each do |given|
      assert refusal(**given).start_with?("invalid_option"), given.inspect
    end
  end
end
