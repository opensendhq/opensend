defmodule Shop.Email do
  @api "https://api.opensend.sh/v1/emails"
  @tolerance 300

  def send(input) do
    case Req.post(@api, auth: {:bearer, setting(:api_key)}, json: input) do
      {:ok, %{status: status, body: body}} when status in 200..299 -> {:ok, body}
      {:ok, %{body: %{"error" => error}}} -> {:error, error["message"]}
      {:ok, %{status: status}} -> {:error, "the API answered #{status}"}
      {:error, error} -> {:error, Exception.message(error)}
    end
  end

  def verify(payload, header) do
    fields =
      for part <- String.split(header || "", ","),
          [name, value] <- [String.split(part, "=", parts: 2)],
          do: {String.trim(name), value}

    with secret when byte_size(secret) > 0 <- setting(:webhook_secret),
         {_, time} <- List.keyfind(fields, "t", 0),
         {at, ""} <- Integer.parse(time),
         true <- abs(System.os_time(:second) - at) <= @tolerance,
         signed = signature("#{time}.#{payload}", secret),
         true <- Enum.any?(fields, &match(&1, signed)) do
      {:ok, Jason.decode!(payload)}
    else
      _ -> {:error, "the signature does not match"}
    end
  end

  defp signature(text, secret) do
    :hmac |> :crypto.mac(:sha256, secret, text) |> Base.encode16(case: :lower)
  end

  defp match({"v1", given}, signed), do: Plug.Crypto.secure_compare(given, signed)
  defp match(_, _), do: false

  defp setting(name), do: Application.fetch_env!(:shop, :email)[name]
end
