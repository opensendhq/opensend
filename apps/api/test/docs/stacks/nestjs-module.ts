import { Module } from '@nestjs/common'
import { OpenSend } from '@open-send/sdk'
import { EmailController } from './email.controller.js'

@Module({
  controllers: [EmailController],
  providers: [{ provide: OpenSend, useFactory: () => new OpenSend() }],
})
export class AppModule {}
