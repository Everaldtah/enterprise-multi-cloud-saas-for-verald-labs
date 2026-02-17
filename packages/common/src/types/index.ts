/**
 * Common types and interfaces for VeraldLabs backend
 */

// ============================================
// USER & AUTH TYPES
// ============================================

export interface JWTPayload {
  sub: string; // User ID
  email: string;
  name?: string;
  organizationId?: string;
  role?: string;
  type: 'access' | 'refresh';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  user: UserDto;
  tokens: TokenPair;
}

export interface UserDto {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  emailVerified: boolean;
  createdAt: Date;
}

// ============================================
// ORGANIZATION TYPES
// ============================================

export interface OrganizationDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  plan: SubscriptionPlan;
  ownerId: string;
  createdAt: Date;
}

export interface MembershipDto {
  id: string;
  userId: string;
  organizationId: string;
  role: MembershipRole;
  organization: OrganizationDto;
}

// ============================================
// PRODUCT TYPES
// ============================================

export interface ProductDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  category: string | null;
  status: ProductStatus;
  visibility: ProductVisibility;
  organizationId: string;
  createdAt: Date;
  publishedAt: Date | null;
}

// ============================================
// API KEY TYPES
// ============================================

export interface ApiKeyDto {
  id: string;
  name: string;
  lastFour: string;
  scopes: string[];
  expiresAt: Date | null;
  createdAt: Date;
  lastUsedAt: Date | null;
}

// ============================================
// PAGINATION TYPES
// ============================================

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ============================================
// ERROR TYPES
// ============================================

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    stack?: string;
  };
  timestamp: string;
  path: string;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
  value?: any;
}

// ============================================
// USAGE TYPES
// ============================================

export interface UsageMetricDto {
  metric: string;
  value: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// ============================================
// CONTACT TYPES
// ============================================

export interface ContactMessageDto {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: Date;
}

// ============================================
// ENUMS (mirroring Prisma)
// ============================================

export enum SubscriptionPlan {
  FREE = 'FREE',
  STARTER = 'STARTER',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE',
}

export enum SubscriptionStatus {
  TRIALING = 'TRIALING',
  ACTIVE = 'ACTIVE',
  PAST_DUE = 'PAST_DUE',
  CANCELLED = 'CANCELLED',
  INCOMPLETE = 'INCOMPLETE',
  INCOMPLETE_EXPIRED = 'INCOMPLETE_EXPIRED',
}

export enum MembershipRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER',
}

export enum ProductStatus {
  DRAFT = 'DRAFT',
  UNDER_REVIEW = 'UNDER_REVIEW',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum ProductVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  UNLISTED = 'UNLISTED',
}

export enum MessageStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  SPAM = 'SPAM',
}

// ============================================
// HTTP REQUEST TYPES
// ============================================

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface FilterQuery {
  search?: string;
  status?: string;
  category?: string;
}
