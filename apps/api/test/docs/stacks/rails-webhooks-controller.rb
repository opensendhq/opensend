class EmailWebhooksController < ActionController::API
  def create
    event = OpenSend.verify_webhook(
      payload: request.raw_post,
      signature: request.headers[OpenSend::SIGNATURE_HEADER],
      secret: ENV.fetch("WEBHOOK_SECRET"),
    )
    if event[:type] == "email.bounced"
      Rails.logger.info("#{event[:data][:emailId]} #{event[:data][:detail]}")
    end
    render plain: "ok"
  rescue OpenSend::Error => error
    render plain: error.message, status: :bad_request
  end
end
