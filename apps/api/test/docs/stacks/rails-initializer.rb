require Rails.root.join("lib/opensend_delivery")

ActiveSupport.on_load(:action_mailer) do
  add_delivery_method :opensend, OpenSendDelivery, api_key: ENV["OPENSEND_API_KEY"]
end
