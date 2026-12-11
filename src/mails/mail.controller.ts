import {
  Body,
  Controller,
  Inject,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { randomInt } from 'node:crypto';
import { firstValueFrom } from 'rxjs';
import { NATS_SERVICE } from '../config';
import { ForgotPasswordDto, RegisterDto } from './dto/mail.dto';

@Controller('mail')
export class MailController {
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    this.client.emit('mail.welcome', { to: dto.email, name: dto.name });
    return { message: 'Correo de bienvenida enviado' };
  }

  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    const code = randomInt(100000, 1000000).toString();
    try {
      await firstValueFrom(
        this.client.send('mail.reset_code', { to: dto.email, code }),
      );
    } catch {
      throw new ServiceUnavailableException('No se pudo enviar el correo');
    }
    return { message: 'Si el correo existe, se envió un código' };
  }
}
