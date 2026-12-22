require "base64"
require "opensend"

class OpenSendDelivery
  OWN_HEADERS = /\A(X|List)-/i

  def initialize(settings)
    @client = OpenSend::Client.new(settings[:api_key])
  end

  def deliver!(mail)
    @client.emails.send({
      from: mail[:from].to_s,
      to: Array(mail.to),
      cc: Array(mail.cc),
      bcc: Array(mail.bcc),
      replyTo: Array(mail.reply_to).first,
      subject: mail.subject,
      html: body_of(mail, "text/html"),
      text: body_of(mail, "text/plain"),
      headers: mail.header_fields.select { |field| field.name.match?(OWN_HEADERS) }.to_h { |field| [field.name, field.value] },
      attachments: mail.attachments.map { |file| file_of(file) },
    }.compact_blank)
  end

  private

  def body_of(mail, type)
    part = type == "text/html" ? mail.html_part : mail.text_part
    part ||= mail if mail.mime_type == type
    part&.decoded
  end

  def file_of(file)
    { filename: file.filename, content: Base64.strict_encode64(file.decoded), contentType: file.mime_type }
  end
end
