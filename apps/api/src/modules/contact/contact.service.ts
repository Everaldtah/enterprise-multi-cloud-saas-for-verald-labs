import { Injectable } from '@nestjs/common';
import { prisma } from '@veraldlabs/database';
import { ContactMessageDto } from '@veraldlabs/common';

@Injectable()
export class ContactService {
  async create(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
    userId?: string;
  }): Promise<ContactMessageDto> {
    const message = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        userId: data.userId,
      },
    });

    return message as ContactMessageDto;
  }

  async findAll(page = 1, pageSize = 20): Promise<{
    messages: ContactMessageDto[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const skip = (page - 1) * pageSize;

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.contactMessage.count(),
    ]);

    return {
      messages: messages as ContactMessageDto[],
      total,
      page,
      pageSize,
    };
  }

  async updateStatus(
    id: string,
    status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'SPAM'
  ): Promise<ContactMessageDto> {
    const message = await prisma.contactMessage.update({
      where: { id },
      data: {
        status,
        ...(status === 'RESOLVED' && { respondedAt: new Date() }),
      },
    });

    return message as ContactMessageDto;
  }
}
