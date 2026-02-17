# VeraldLabs Backend Platform

Production-ready, scalable SaaS backend for the VeraldLabs AI platform.

## Overview

This backend platform provides a complete foundation for the VeraldLabs AI SaaS, including:

- **Authentication**: JWT-based auth with refresh tokens, email verification, password reset
- **Multi-tenant Organizations**: Role-based access control (RBAC), team management
- **Product Management**: Catalog system with visibility controls
- **Usage Tracking**: Metering and quota enforcement
- **Contact Management**: Support ticket system
- **API Architecture**: NestJS REST API with Swagger documentation
- **Database**: PostgreSQL with Prisma ORM
- **Security**: Argon2 password hashing, rate limiting, CORS protection
- **Future-Ready**: Stripe billing hooks, AI service infrastructure, job queues

## Tech Stack

### Core
- **Runtime**: Node.js 20+ LTS
- **Language**: TypeScript
- **Framework**: NestJS (enterprise-grade Node.js framework)

### Database
- **Database**: PostgreSQL 16
- **ORM**: Prisma
- **Cache**: Redis 7

### Authentication & Security
- **Passwords**: Argon2 (Password Hashing Competition winner)
- **JWT**: Access + refresh token pattern
- **Email**: Resend (transactional emails)

### DevOps
- **Containerization**: Docker + Docker Compose
- **API Docs**: Swagger/OpenAPI
- **Logging**: Pino (structured JSON logs)

## Project Structure

```
veraldlabs-backend/
├── apps/
│   └── api/                        # Main NestJS application
│       ├── src/
│       │   ├── common/              # Shared infrastructure
│       │   │   ├── decorators/      # Custom decorators
│       │   │   ├── guards/          # Auth & authorization guards
│       │   │   ├── interceptors/    # Response transformation & logging
│       │   │   ├── filters/         # Global error handling
│       │   │   └── dto/            # Common DTOs
│       │   ├── modules/             # Feature modules
│       │   │   ├── auth/            # Authentication endpoints
│       │   │   ├── users/           # User management
│       │   │   ├── organizations/   # Multi-tenant orgs
│       │   │   ├── products/        # Product catalog
│       │   │   ├── contact/         # Contact form
│       │   │   └── usage/           # Usage metering
│       │   ├── controllers/         # Root controllers
│       │   ├── main.ts              # Application entry point
│       │   └── app.module.ts        # Root module
│       ├── package.json
│       ├── tsconfig.json
│       └── nest-cli.json
├── packages/
│   ├── database/                    # Prisma database layer
│   │   ├── prisma/
│   │   │   ├── schema.prisma       # Database schema
│   │   │   └── seed.ts            # Seed data
│   │   └── src/
│   ├── auth/                        # Authentication services
│   │   └── src/
│   │       └── services/
│   │           ├── password.service.ts
│   │           ├── jwt.service.ts
│   │           ├── email.service.ts
│   │           └── rate-limit.service.ts
│   └── common/                      # Shared utilities
│       └── src/
│           ├── types/               # TypeScript types
│           ├── constants/          # App constants
│           ├── utils/              # Helper functions
│           └── errors/             # Error classes
├── docker-compose.yml              # Local development
├── Dockerfile                      # Production container
├── .env.example                   # Environment template
└── package.json                   # Monorepo root
```

## Quick Start

### Prerequisites

- Node.js 20+ LTS
- Docker & Docker Compose (for local database)
- Git

### 1. Clone & Install

```bash
# Navigate to project directory
cd "verald labs backend data"

# Install dependencies
npm install
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and set your values
# Minimum required:
# - DATABASE_URL
# - JWT_ACCESS_SECRET
# - JWT_REFRESH_SECRET
```

Generate secure secrets:
```bash
openssl rand -base64 64  # Use for JWT secrets
```

### 3. Start Database (Docker)

```bash
# Start PostgreSQL & Redis
docker-compose up -d postgres redis

# Wait for services to be healthy (10-15 seconds)
docker-compose logs -f postgres
```

### 4. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed
```

### 5. Start API Server

```bash
# Development mode (auto-reload)
npm run dev

# Or from apps/api
npm run dev --workspace=apps/api
```

### 6. Verify

API will start at http://localhost:3001

- **API**: http://localhost:3001/api
- **Health**: http://localhost:3001/api/health
- **Swagger Docs**: http://localhost:3001/api/docs
- **Database GUI**: http://localhost:5050 (PgAdmin - optional)

## API Endpoints

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login with email/password | ❌ |
| POST | `/refresh` | Refresh access token | ❌ |
| POST | `/verify-email` | Verify email address | ❌ |
| POST | `/request-password-reset` | Request reset email | ❌ |
| POST | `/reset-password` | Reset password | ❌ |
| GET | `/me` | Get current user | ✅ |

### Users (`/api/v1/users`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/me` | Get user profile |
| PATCH | `/me` | Update profile |
| DELETE | `/me` | Delete account |

### Organizations (`/api/v1/organizations`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List user's organizations |
| GET | `/:id` | Get organization details |
| POST | `/` | Create organization |
| PATCH | `/:id` | Update organization |
| DELETE | `/:id` | Delete organization |
| GET | `/:id/members` | List members |
| DELETE | `/:id/members/:memberId` | Remove member |
| PATCH | `/:id/members/:memberId/role` | Update role |

### Products (`/api/v1/products`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List products | ❌ |
| GET | `/slug/:slug` | Get by slug | ❌ |
| POST | `/` | Create product | ✅ |
| PATCH | `/:id` | Update product | ✅ |
| DELETE | `/:id` | Delete product | ✅ |

### Contact (`/api/v1/contact`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Submit contact form | ❌ |
| GET | `/` | List messages | ✅ Admin |
| PATCH | `/:id/status` | Update status | ✅ Admin |

### Usage (`/api/v1/usage`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get usage metrics |
| GET | `/summary` | Get usage summary |
| POST | `/` | Log metric (internal) |

## Database Schema

### Core Models

- **User**: Accounts, authentication, profile
- **Organization**: Multi-tenant SaaS organizations
- **Membership**: User-organization relationships with roles
- **Product**: Product catalog
- **ApiKey**: API key authentication
- **UsageLog**: Usage metering & analytics
- **ContactMessage**: Support tickets
- **AuditLog**: Security audit trail

### Relationships

```
User 1:N Membership N:1 Organization
User 1:N ApiKey
User 1:N UsageLog
Organization 1:N Product
Organization 1:N ApiKey
Organization 1:N UsageLog
```

## Authentication

### JWT Token Pattern

```typescript
// Access token (short-lived)
const accessToken = jwt.sign(payload, secret, { expiresIn: '15m' });

// Refresh token (long-lived)
const refreshToken = jwt.sign(payload, secret, { expiresIn: '7d' });
```

### API Key Authentication

Include in headers:
```
X-Api-Key: vk_live_xxxxx
```

## Deployment

### Environment Variables

See `.env.example` for complete list.

Required for production:
- `DATABASE_URL`
- `JWT_ACCESS_SECRET` (min 64 chars)
- `JWT_REFRESH_SECRET` (min 64 chars)
- `REDIS_URL`
- `NODE_ENV=production`

### Railway (Recommended)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis

# Deploy
railway up
```

### Render

```bash
# Install Render CLI
npm install -g @renderdev/cli

# Deploy
render deploy
```

### Fly.io

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Launch
fly launch
fly deploy
```

### Docker Production

```bash
# Build image
docker build -t veraldlabs-backend .

# Run
docker run -p 3001:3001 \
  -e DATABASE_URL="..." \
  -e JWT_ACCESS_SECRET="..." \
  veraldlabs-backend
```

## Monitoring & Observability

### Health Checks

```bash
curl http://localhost:3001/api/health
```

Response:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

### Logging

Logs are structured JSON for easy parsing:

```json
{
  "level": "info",
  "time": "2025-01-15T10:30:00.000Z",
  "method": "GET",
  "url": "/api/v1/users/me",
  "status": 200,
  "duration": 45
}
```

## Security Features

- ✅ **Argon2** password hashing (GPU-resistant)
- ✅ **JWT** with short-lived access tokens
- ✅ **Refresh token** rotation
- ✅ **Rate limiting** (configurable per endpoint)
- ✅ **CORS** protection
- ✅ **Helmet** security headers
- ✅ **Input validation** with class-validator
- ✅ **SQL injection** prevention (Prisma)
- ✅ **XSS** protection
- ✅ **Audit logging** for security events

## Rate Limits

Default limits (configurable):

| Endpoint | Limit | Window |
|----------|-------|--------|
| General API | 100 req | 1 minute |
| Auth endpoints | 5 req | 1 minute |
| API key endpoints | 10 req | 1 minute |

## Subscription Quotas

| Plan | Orgs | Members/Org | API Keys | Products | API Requests/Day |
|------|-------|-------------|----------|----------|-----------------|
| FREE | 1 | 2 | 3 | 5 | 1,000 |
| STARTER | 3 | 5 | 10 | 25 | 10,000 |
| PRO | 10 | 20 | 50 | 100 | 100,000 |
| ENTERPRISE | Unlimited | Unlimited | Unlimited | Unlimited | Unlimited |

## Future Enhancements (Hooks Ready)

### Stripe Billing
- Subscription management
- Checkout sessions
- Webhook handling
- Usage-based billing

### AI Services
- Job queue processing (BullMQ)
- Vector database connectors
- Agent execution microservices
- File storage & uploads

### Analytics
- Usage dashboards
- Cost analysis
- Performance monitoring
- Error tracking (Sentry)

## Troubleshooting

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

### Migration Errors

```bash
# Reset database (WARNING: deletes all data)
npm run prisma:reset

# Or manually
npx prisma migrate reset
```

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001

# Kill process
kill -9 <PID>

# Or use different port
PORT=3002 npm run dev
```

## Development Tips

### Code Structure

- **Modules**: Feature-based organization
- **DTOs**: Request/response validation
- **Services**: Business logic
- **Guards**: Authentication & authorization
- **Interceptors**: Cross-cutting concerns

### Adding New Endpoints

```bash
# Generate module
nest g module products

# Generate controller
nest g controller products

# Generate service
nest g service products
```

### Database Changes

```bash
# Modify schema.prisma
# Then run:
npm run prisma:migrate

# Or for development:
npm run prisma:push  # Skip migration creation
```

## Support

- **Issues**: https://github.com/veraldlabs/backend/issues
- **Email**: support@veraldlabs.co.uk
- **Documentation**: https://docs.veraldlabs.co.uk

## License

PROPRIETARY - Copyright © 2025 VeraldLabs

---

Built with ❤️ by VeraldLabs
