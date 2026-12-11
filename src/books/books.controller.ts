import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError } from 'rxjs';
import { NATS_SERVICE } from '../config';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { BookPaginationDto, CreateBookDto, UpdateBookDto } from './dto';

@Controller('books')
export class BooksController {
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) {}

  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  createBook(@Body() createBookDto: CreateBookDto) {
    return this.client.send({ cmd: 'createBook' }, createBookDto).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  @Get()
  findAllBooks(@Query() bookPaginationDto: BookPaginationDto) {
    return this.client.send({ cmd: 'findAllBooks' }, bookPaginationDto).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  @Get('genres')
  findAllGenres() {
    return this.client.send({ cmd: 'findAllGenres' }, {}).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.client.send({ cmd: 'findOneBook' }, { id }).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  @UseGuards(AuthGuard, AdminGuard)
  @Patch(':id')
  updateBook(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    return this.client
      .send({ cmd: 'updateBook' }, { id, ...updateBookDto })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @UseGuards(AuthGuard, AdminGuard)
  @Delete(':id')
  deleteBook(@Param('id', ParseIntPipe) id: number) {
    return this.client.send({ cmd: 'deleteBook' }, { id }).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }
}
