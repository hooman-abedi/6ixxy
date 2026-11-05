import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { CreateUserDto } from './dto/create-user.dto';

function generateTempPassword(): string {
  return crypto.randomBytes(6).toString('base64url');
}

@Injectable()
export class UsersService {
  constructor (
    private prisma: PrismaService, 
    private emailService: EmailService,
  ) {}

  async createCustomer(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        phone: dto.phone,
        passwordHash,
        role: 'CUSTOMER',
      },
    });

    await this.emailService.sendInviteEmail(user.email, user.name, tempPassword);

    const { passwordHash: _omit, ...safeUser } = user;
    return safeUser;
  }

  findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  async remove(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}