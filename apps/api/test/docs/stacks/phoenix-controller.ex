defmodule ShopWeb.EmailController do
  use ShopWeb, :controller

  require Logger

  def create(conn, _params) do
    case Shop.Email.send(%{
           from: "Acme <hello@mail.example.com>",
           to: "ada@example.com",
           subject: "Your receipt for November",
           html: "<p>Thanks for your order.</p>"
         }) do
      {:ok, email} -> json(conn, Map.take(email, ["id", "status"]))
      {:error, message} -> conn |> put_status(502) |> json(%{error: message})
    end
  end

  def webhook(conn, _params) do
    signature = conn |> get_req_header("opensend-signature") |> List.first()

    case Shop.Email.verify(conn.private[:raw_body], signature) do
      {:ok, %{"type" => "email.bounced", "data" => data}} ->
        Logger.info("#{data["emailId"]} #{data["detail"]}")
        text(conn, "ok")

      {:ok, _event} ->
        text(conn, "ok")

      {:error, message} ->
        conn |> put_status(400) |> text(message)
    end
  end
end
