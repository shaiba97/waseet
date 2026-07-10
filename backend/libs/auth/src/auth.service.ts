import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@app/prisma';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async signUp(email: string, password: string, metadata?: Record<string, unknown>) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('Email already registered');

    const hashed = await bcrypt.hash(password, 12);
    const agreedToTerms = metadata?.agreed_to_terms === true;
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashed,
        fullName: (metadata?.full_name as string) ?? null,
        role: (metadata?.role as string) ?? 'student',
        agreedToTerms,
      },
    });

    const tokens = await this.generateTokens(user.id, user.email, user.fullName, user.role);
    return { user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, agreedToTerms: user.agreedToTerms, createdAt: user.createdAt }, ...tokens };
  }

  async signIn(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.generateTokens(user.id, user.email, user.fullName, user.role);
    return { user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, agreedToTerms: user.agreedToTerms, createdAt: user.createdAt }, ...tokens };
  }

  private async generateTokens(userId: string, email: string, fullName: string | null, role: string) {
    const payload = { sub: userId, email, fullName, role };
    const accessToken = this.jwt.sign(payload, { expiresIn: '7d' });
    return { access_token: accessToken };
  }
}
