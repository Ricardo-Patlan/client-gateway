import { Module } from '@nestjs/common';
import { BooksController } from './books.controller';
import { NatsModule } from '../transports/nats.module';

@Module({
  imports: [NatsModule],
  controllers: [BooksController],
  providers: [],
})
export class BooksModule {}
