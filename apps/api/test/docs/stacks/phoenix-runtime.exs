config :shop, :email,
  api_key: System.fetch_env!("OPENSEND_API_KEY"),
  webhook_secret: System.fetch_env!("WEBHOOK_SECRET")
