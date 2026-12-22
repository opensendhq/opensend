defmodule Webhook do
  @tolerance 300

  def verify(payload, header, secret) when byte_size(secret) > 0 do
    fields =
      for part <- String.split(header || "", ","),
          [name, value] <- [String.split(part, "=", parts: 2)],
          do: {String.trim(name), value}

    with {_, time} <- List.keyfind(fields, "t", 0),
         {at, ""} <- Integer.parse(time),
         true <- abs(System.os_time(:second) - at) <= @tolerance,
         signed = signature("#{time}.#{payload}", secret),
         true <- Enum.any?(fields, &match(&1, signed)) do
      {:ok, JSON.decode!(payload)}
    else
      _ -> {:error, "the signature does not match"}
    end
  end

  defp signature(text, secret) do
    :hmac |> :crypto.mac(:sha256, secret, text) |> Base.encode16(case: :lower)
  end

  defp match({"v1", given}, signed) when byte_size(given) == byte_size(signed),
    do: :crypto.hash_equals(given, signed)

  defp match(_, _), do: false
end
