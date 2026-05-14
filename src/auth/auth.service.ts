import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';

import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  async register(dto: any) {
    const exists = await this.users.findByEmail(dto.email);

    if (exists) throw new BadRequestException('Email exists');

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = await this.users.create({
      ...dto,
      password: hashed,
    });

    return { message: 'Registered', user };
  }

  async login(dto: any) {
    const user = await this.users.findByEmail(dto.email);

    if (!user) throw new UnauthorizedException();

    const valid = await bcrypt.compare(dto.password, user.password);

    if (!valid) throw new UnauthorizedException();

    const token = this.jwt.sign({
      id: user.id,
      email: user.email,
    });

    return { access_token: token };
  }
}
