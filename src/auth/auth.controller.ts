import {
  Controller,
  Inject,
  Post,
  Get,
  Body,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { NATS_SERVICE } from '../config';
import { LoginUserDto, RegisterUserDto, UpdateProfileDto } from './dto';
import { catchError, tap } from 'rxjs';
import { AuthResponse } from './interfaces/auth-response.interface';
import { AuthGuard } from './guards/auth.guard';
import type { CurrentUser } from './interfaces/current-user.interface';
import { User } from './decorators/user.decorator';
import { Token } from './decorators/token.decorator';

@Controller('auth')
export class AuthController {
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) {}

  @Post('register')
  registerUser(@Body() registerUserDto: RegisterUserDto) {
    return this.client
      .send<AuthResponse>('auth.register.user', registerUserDto)
      .pipe(
        tap(({ user }) => {
          this.client.emit('mail.welcome', { to: user.email, name: user.name });
        }),
        catchError((error) => {
          throw new RpcException(error);
        }),
      );
  }

  @Post('login')
  loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.client.send('auth.login.user', loginUserDto).pipe(
      catchError((error) => {
        throw new RpcException(error);
      }),
    );
  }

  @UseGuards(AuthGuard)
  @Get('verify')
  verifyToken(@User() user: CurrentUser, @Token() token: string) {
    return { user, token };
  }

  @UseGuards(AuthGuard)
  @Patch('profile')
  updateProfile(
    @User() user: CurrentUser,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.client
      .send('auth.update.profile', { id: user.id, ...updateProfileDto })
      .pipe(
        catchError((error) => {
          throw new RpcException(error);
        }),
      );
  }
}
