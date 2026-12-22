import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  Inject,
  Post,
  Req,
  type RawBodyRequest,
} from '@nestjs/common'
import {
  OPENSEND_SIGNATURE_HEADER,
  OpenSend,
  OpenSendError,
  verifyWebhook,
} from '@open-send/sdk'
import type { Request } from 'express'

@Controller('api')
export class EmailController {
  constructor(@Inject(OpenSend) private readonly opensend: OpenSend) {}

  @Post('send')
  async send() {
    const email = await this.opensend.emails.send({
      from: 'Acme <hello@mail.example.com>',
      to: 'ada@example.com',
      subject: 'Your receipt for November',
      html: '<p>Thanks for your order.</p>',
    })
    return { id: email.id, status: email.status }
  }

  @Post('webhooks/email')
  @HttpCode(200)
  async webhook(
    @Req() request: RawBodyRequest<Request>,
    @Headers(OPENSEND_SIGNATURE_HEADER) signature: string,
  ) {
    try {
      const event = await verifyWebhook({
        payload: request.rawBody?.toString('utf8') ?? '',
        signature,
        secret: process.env.WEBHOOK_SECRET ?? '',
      })
      if (event.type === 'email.bounced') {
        console.log(event.data.emailId, event.data.detail)
      }
      return 'ok'
    } catch (error) {
      if (error instanceof OpenSendError) throw new BadRequestException(error.message)
      throw error
    }
  }
}
