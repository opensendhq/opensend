plug Plug.Parsers,
  parsers: [:urlencoded, :multipart, :json],
  pass: ["*/*"],
  body_reader: {ShopWeb.RawBody, :read_body, []},
  json_decoder: Phoenix.json_library()
