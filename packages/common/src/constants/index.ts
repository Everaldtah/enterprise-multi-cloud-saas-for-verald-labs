/**
 * Application constants for VeraldLabs
 */

// ============================================
// HTTP STATUS CODES
// ============================================

export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

// ============================================
// ERROR CODES
// ============================================

export const ErrorCode = {
  // Authentication & Authorization
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',

  // User & Account
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  EMAIL_VERIFICATION_FAILED: 'EMAIL_VERIFICATION_FAILED',

  // Organization
  ORGANIZATION_NOT_FOUND: 'ORGANIZATION_NOT_FOUND',
  ORGANIZATION_SLUG_EXISTS: 'ORGANIZATION_SLUG_EXISTS',
  NOT_ORGANIZATION_MEMBER: 'NOT_ORGANIZATION_MEMBER',
  INSUFFICIENT_ROLE: 'INSUFFICIENT_ROLE',

  // Resources
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_ALREADY_EXISTS: 'RESOURCE_ALREADY_EXISTS',
  RESOURCE_LOCKED: 'RESOURCE_LOCKED',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  INVALID_QUERY: 'INVALID_QUERY',

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',

  // External Services
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  PAYMENT_REQUIRED: 'PAYMENT_REQUIRED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // Server
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  CONFIGURATION_ERROR: 'CONFIGURATION_ERROR',
} as const;

// ============================================
// AUTHENTICATION CONSTANTS
// ============================================

export const AuthConstants = {
  ACCESS_TOKEN_EXPIRATION: '15m',
  REFRESH_TOKEN_EXPIRATION: '7d',
  REFRESH_TOKEN_LENGTH: 32,
  VERIFICATION_TOKEN_LENGTH: 32,
  RESET_TOKEN_LENGTH: 32,
  RESET_TOKEN_EXPIRATION: '1h',
} as const;

// ============================================
// RATE LIMITING
// ============================================

export const RateLimitConfig = {
  // General API
  GENERAL: {
    windowMs: 60 * 1000, // 1 minute
    max: 100,
  },

  // Authentication endpoints
  AUTH: {
    windowMs: 60 * 1000, // 1 minute
    max: 5,
  },

  // API key endpoints
  API_KEY: {
    windowMs: 60 * 1000, // 1 minute
    max: 10,
  },
} as const;

// ============================================
// SUBSCRIPTION QUOTAS
// ============================================

export const SubscriptionQuotas = {
  FREE: {
    maxOrganizations: 1,
    maxMembersPerOrg: 2,
    maxApiKeys: 3,
    maxProducts: 5,
    apiRequestsPerDay: 1000,
  },
  STARTER: {
    maxOrganizations: 3,
    maxMembersPerOrg: 5,
    maxApiKeys: 10,
    maxProducts: 25,
    apiRequestsPerDay: 10000,
  },
  PRO: {
    maxOrganizations: 10,
    maxMembersPerOrg: 20,
    maxApiKeys: 50,
    maxProducts: 100,
    apiRequestsPerDay: 100000,
  },
  ENTERPRISE: {
    maxOrganizations: -1, // Unlimited
    maxMembersPerOrg: -1,
    maxApiKeys: -1,
    maxProducts: -1,
    apiRequestsPerDay: -1,
  },
} as const;

// ============================================
// PAGINATION
// ============================================

export const PaginationDefaults = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

// ============================================
// FILE UPLOAD
// ============================================

export const FileUploadLimits = {
  MAX_FILE_SIZE_MB: 10,
  MAX_FILE_SIZE_BYTES: 10 * 1024 * 1024,
  MAX_REQUEST_SIZE_MB: 1,
  MAX_REQUEST_SIZE_BYTES: 1 * 1024 * 1024,

  // Allowed mime types
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'text/plain', 'text/markdown'],
} as const;

// ============================================
// CACHE KEYS
// ============================================

export const CacheKeys = {
  USER: (id: string) => `user:${id}`,
  ORGANIZATION: (id: string) => `organization:${id}`,
  MEMBERSHIPS: (userId: string) => `memberships:${userId}`,
  API_KEY: (key: string) => `api_key:${key}`,
  USAGE: (orgId: string, metric: string) => `usage:${orgId}:${metric}`,
} as const;

// ============================================
// AUDIT ACTIONS
// ============================================

export const AuditActions = {
  // Authentication
  USER_LOGIN: 'user.login',
  USER_LOGOUT: 'user.logout',
  USER_REGISTER: 'user.register',
  USER_VERIFY_EMAIL: 'user.verify_email',
  # SECURITY FIX: Removed hardcoded credential
  # USER_RESET_PASSWORD: 'user.reset_password',
  # TODO: Use environment variable instead

  // Organization
  ORG_CREATE: 'org.create',
  ORG_UPDATE: 'org.update',
  ORG_DELETE: 'org.delete',

  // Membership
  MEMBER_INVITE: 'member.invite',
  MEMBER_ACCEPT: 'member.accept',
  MEMBER_REMOVE: 'member.remove',
  MEMBER_ROLE_UPDATE: 'member.role_update',

  // API Keys
  API_KEY_CREATE: 'api_key.create',
  API_KEY_DELETE: 'api_key.delete',
  API_KEY_ROTATE: 'api_key.rotate',

  // Products
  PRODUCT_CREATE: 'product.create',
  PRODUCT_UPDATE: 'product.update',
  PRODUCT_DELETE: 'product.delete',
  PRODUCT_PUBLISH: 'product.publish',

  // Billing
  SUBSCRIPTION_CREATE: 'subscription.create',
  SUBSCRIPTION_UPDATE: 'subscription.update',
  SUBSCRIPTION_CANCEL: 'subscription.cancel',
} as const;

// ============================================
// EMAIL TEMPLATES
// ============================================

export const EmailTemplates = {
  VERIFY_EMAIL: 'verify-email',
  # SECURITY FIX: Removed hardcoded credential
  # RESET_PASSWORD: 'reset-password',
  # TODO: Use environment variable instead
  WELCOME: 'welcome',
  INVITE_MEMBER: 'invite-member',
  SUBSCRIPTION_CONFIRMED: 'subscription-confirmed',
  SUBSCRIPTION_CANCELLED: 'subscription-cancelled',
} as const;
