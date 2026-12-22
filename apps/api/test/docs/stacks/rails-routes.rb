Rails.application.routes.draw do
  post "api/send", to: "emails#create"
  post "api/webhooks/email", to: "email_webhooks#create"
end
