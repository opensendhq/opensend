class EmailsController < ApplicationController
  def create
    email = OpenSend::Client.new.emails.send(
      from: "Acme <hello@mail.example.com>",
      to: "ada@example.com",
      subject: "Your receipt for November",
      html: "<p>Thanks for your order.</p>",
    )
    render json: { id: email[:id], status: email[:status] }
  end
end
