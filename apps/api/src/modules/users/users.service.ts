import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@veraldlabs/database';
import { UserDto } from '@veraldlabs/common';

@Injectable()
export class UsersService {
  async findById(id: string): Promise<UserDto> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as UserDto;
  }

  async updateProfile(
    id: string,
    data: { name?: string; avatar?: string }
  ): Promise<UserDto> {
    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    return user as UserDto;
  }

  async deleteAccount(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }
}
