defmodule Shop.MailAdapter do
  use Swoosh.Adapter

  @impl true
  def deliver(%Swoosh.Email{} = email, _config) do
    %{
      from: sender(email.from),
      to: bare(email.to),
      cc: bare(email.cc),
      bcc: bare(email.bcc),
      replyTo: email.reply_to |> bare() |> List.first(),
      subject: email.subject,
      text: email.text_body,
      html: email.html_body,
      headers: email.headers,
      attachments: Enum.map(email.attachments, &file/1)
    }
    |> Map.reject(fn {_, value} -> value in [nil, "", []] or value == %{} end)
    |> Shop.Email.send()
  end

  defp sender({name, address}) when name in [nil, ""], do: address
  defp sender({name, address}), do: "#{name} <#{address}>"

  defp bare(people), do: for({_, address} <- List.wrap(people), do: address)

  defp file(attachment) do
    %{
      filename: attachment.filename,
      content: Swoosh.Attachment.get_content(attachment, :base64),
      contentType: attachment.content_type
    }
  end
end
