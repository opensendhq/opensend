scope "/api", ShopWeb do
  pipe_through :api

  post "/send", EmailController, :create
  post "/webhooks/email", EmailController, :webhook
end
