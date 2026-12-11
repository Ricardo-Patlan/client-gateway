import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Inject,
  Query,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError } from 'rxjs';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderPaginationDto } from './dto/order-pagination';
import { StatusDto } from './dto/status.dto';
import { PaginationDto } from '../common';
import { NATS_SERVICE } from '../config';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { User } from '../auth/decorators/user.decorator';
import type { CurrentUser } from '../auth/interfaces/current-user.interface';

@UseGuards(AuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) {}

  private ownerFilter(user: CurrentUser) {
    return user.role === 'ADMIN' ? {} : { userId: user.id };
  }

  @Post()
  create(@User() user: CurrentUser, @Body() createOrderDto: CreateOrderDto) {
    return this.client
      .send('createOrder', {
        ...createOrderDto,
        userId: user.id,
        userEmail: user.email,
      })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @Get()
  findAll(
    @User() user: CurrentUser,
    @Query() orderPaginationDto: OrderPaginationDto,
  ) {
    return this.client
      .send('findAllOrders', {
        ...orderPaginationDto,
        ...this.ownerFilter(user),
      })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @Get('id/:id')
  findOne(@User() user: CurrentUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.client
      .send('findOneOrder', { id, ...this.ownerFilter(user) })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @Post(':id/pay')
  payOrder(@User() user: CurrentUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.client
      .send('payOrder', { id, ...this.ownerFilter(user) })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @Get(':status')
  findAllByStatus(
    @User() user: CurrentUser,
    @Param() statusDto: StatusDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.client
      .send('findAllOrders', {
        ...paginationDto,
        status: statusDto.status,
        ...this.ownerFilter(user),
      })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() statusDto: StatusDto,
  ) {
    return this.client
      .send('changeOrderStatus', { id, status: statusDto.status })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }
}
