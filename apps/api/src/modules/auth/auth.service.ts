import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { prisma } from '@veraldlabs/database';
import { passwordService, jwtService, emailService } from '@veraldlabs/auth';
import { generateSecureToken } from '@veraldlabs/common';
import { AuthResponse, UserDto } from '@veraldlabs/common';
import { LoginDto, RegisterDto, RefreshTokenDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  /**
   * Register a new user
   */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const { email, password, name } = dto;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await passwordService.hash(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        verificationToken: generateSecureToken(32),
      },
    });

    // Send verification email
    const emailSent = await emailService.sendVerificationEmail(
      user.email,
      user.name,
      user.verificationToken!
    );

    if (!emailSent) {
      console.warn('[AuthService] Failed to send verification email');
    }

    // Generate tokens
    const tokens = jwtService.generateTokens({
      sub: user.id,
      email: user.email,
      name: user.name || undefined,
    });

    return {
      user: this.mapUserToDto(user),
      tokens,
    };
  }

  /**
   * Login user
   */
  async login(dto: LoginDto): Promise<AuthResponse> {
    const { email, password } = dto;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await passwordService.verify(user.passwordHash, password);

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const tokens = jwtService.generateTokens({
      sub: user.id,
      email: user.email,
      name: user.name || undefined,
    });

    return {
      user: this.mapUserToDto(user),
      tokens,
    };
  }

  /**
   * Refresh access token
   */
  async refreshTokens(dto: RefreshTokenDto): Promise<TokenPair> {
    const { refreshToken } = dto;

    try {
      const payload = jwtService.verifyRefreshToken(refreshToken);

      // Check if user still exists
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Generate new tokens
      return jwtService.generateTokens({
        sub: user.id,
        email: user.email,
        name: user.name || undefined,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(token: string): Promise<{ verified: boolean }> {
    const user = await prisma.user.findUnique({
      where: { verificationToken: token },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid verification token');
    }

    if (user.emailVerified) {
      return { verified: true };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
        verificationToken: null,
      },
    });

    // Send welcome email
    await emailService.sendWelcomeEmail(user.email, user.name);

    return { verified: true };
  }

  /**
   * Initiate password reset
   */
  async requestPasswordReset(email: string): Promise<{ sent: boolean }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return true to prevent email enumeration
    if (!user) {
      return { sent: true };
    }

    const resetToken = generateSecureToken(32);
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpires,
      },
    });

    await emailService.sendPasswordResetEmail(user.email, user.name, resetToken);

    return { sent: true };
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ reset: boolean }> {
    const user = await prisma.user.findUnique({
      where: { resetToken: token },
    });

    if (!user || !user.resetTokenExpires || user.resetTokenExpires < new Date()) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    const passwordHash = await passwordService.hash(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return { reset: true };
  }

  /**
   * Map User entity to DTO
   */
  private mapUserToDto(user: any): UserDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    };
  }
}
