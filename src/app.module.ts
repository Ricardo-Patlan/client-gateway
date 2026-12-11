import { Module } from '@nestjs/common';
import { BooksModule } from './books/books.module';
import { OrdersModule } from './orders/orders.module';
import { NatsModule } from './transports/nats.module';
import { AuthModule } from './auth/auth.module';
import { MailController } from './mails/mail.controller';

@Module({
  imports: [BooksModule, OrdersModule, NatsModule, AuthModule],
  controllers: [MailController],
  providers: [],
})
export class AppModule {}
