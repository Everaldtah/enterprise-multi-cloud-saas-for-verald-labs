import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { prisma } from '@veraldlabs/database';
import { OrganizationDto, MembershipDto, PaginatedResponse } from '@veraldlabs/common';
import { calculatePagination, createSlug } from '@veraldlabs/common';
import { MembershipRole } from '@veraldlabs/common';

@Injectable()
export class OrganizationsService {
  async findAll(
    userId: string,
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<OrganizationDto>> {
    const skip = (page - 1) * pageSize;

    const [organizations, total] = await Promise.all([
      prisma.organization.findMany({
        where: {
          memberships: {
            some: { userId },
          },
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.organization.count({
        where: {
          memberships: {
            some: { userId },
          },
        },
      }),
    ]);

    return {
      data: organizations as OrganizationDto[],
      meta: calculatePagination(total, page, pageSize),
    };
  }

  async findById(id: string, userId: string): Promise<OrganizationDto> {
    const organization = await prisma.organization.findFirst({
      where: {
        id,
        memberships: {
          some: { userId },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization as OrganizationDto;
  }

  async create(
    userId: string,
    data: { name: string; description?: string }
  ): Promise<OrganizationDto> {
    const slug = createSlug(data.name);

    const organization = await prisma.organization.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        ownerId: userId,
      },
    });

    // Create owner membership
    await prisma.membership.create({
      data: {
        userId,
        organizationId: organization.id,
        role: MembershipRole.OWNER,
      },
    });

    return organization as OrganizationDto;
  }

  async update(
    id: string,
    userId: string,
    data: { name?: string; description?: string; logo?: string }
  ): Promise<OrganizationDto> {
    const membership = await this.getMembership(id, userId);

    if (
      membership.role !== MembershipRole.OWNER &&
      membership.role !== MembershipRole.ADMIN
    ) {
      throw new ForbiddenException('Only owners and admins can update organization');
    }

    const organization = await prisma.organization.update({
      where: { id },
      data,
    });

    return organization as OrganizationDto;
  }

  async delete(id: string, userId: string): Promise<void> {
    const membership = await this.getMembership(id, userId);

    if (membership.role !== MembershipRole.OWNER) {
      throw new ForbiddenException('Only owners can delete organization');
    }

    await prisma.organization.delete({
      where: { id },
    });
  }

  async getMembers(organizationId: string): Promise<MembershipDto[]> {
    const memberships = await prisma.membership.findMany({
      where: { organizationId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            avatar: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    return memberships as MembershipDto[];
  }

  async removeMember(
    organizationId: string,
    userId: string,
    memberId: string
  ): Promise<void> {
    const membership = await this.getMembership(organizationId, userId);

    if (membership.role !== MembershipRole.OWNER) {
      throw new ForbiddenException('Only owners can remove members');
    }

    await prisma.membership.delete({
      where: { id: memberId },
    });
  }

  async updateMemberRole(
    organizationId: string,
    userId: string,
    memberId: string,
    newRole: MembershipRole
  ): Promise<MembershipDto> {
    const membership = await this.getMembership(organizationId, userId);

    if (membership.role !== MembershipRole.OWNER) {
      throw new ForbiddenException('Only owners can update member roles');
    }

    const updated = await prisma.membership.update({
      where: { id: memberId },
      data: { role: newRole },
      include: {
        user: true,
        organization: true,
      },
    });

    return updated as MembershipDto;
  }

  private async getMembership(
    organizationId: string,
    userId: string
  ): Promise<any> {
    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!membership) {
      throw new NotFoundException('Organization membership not found');
    }

    return membership;
  }
}
