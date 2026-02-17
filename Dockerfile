# Multi-stage Dockerfile for VeraldLabs Backend
# Supports development, staging, and production builds

# Stage 1: Base image
FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies for native modules
RUN apk add --no-cache \
    postgresql-client \
    python3 \
    make \
    g++

# Copy package files
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/database/package*.json ./packages/database/
COPY packages/auth/package*.json ./packages/auth/
COPY packages/common/package*.json ./packages/common/

# Stage 2: Development
FROM base AS development
RUN npm ci -q
RUN npm run build --workspace=packages/common --if-present
RUN npm run build --workspace=packages/database --if-present
RUN npm run build --workspace=packages/auth --if-present

WORKDIR /app/apps/api
RUN npm ci -q

# Expose port
EXPOSE 3001

# Start development server
CMD ["npm", "run", "start:dev"]

# Stage 3: Dependencies (for production)
FROM base AS dependencies
RUN npm ci --production -q
WORKDIR /app/packages
RUN npm ci --production -q --workspaces --if-present

# Stage 4: Build
FROM base AS build
RUN npm ci -q
RUN npm run build

# Stage 5: Production
FROM node:20-alpine AS production
WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --only=production -q

# Copy built application
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/common/dist ./packages/common/dist
COPY --from=build /app/packages/database/dist ./packages/database/dist
COPY --from=build /app/packages/auth/dist ./packages/auth/dist

# Copy package files for runtime
COPY apps/api/package*.json ./apps/api/
COPY packages/*/package*.json ./packages/*/

# Create non-root user
RUN addgroup -g 1001 -S veraldlabs && \
    adduser -S veraldlabs -u 1001 && \
    chown -R veraldlabs:veraldlabs /app

USER veraldlabs

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3001/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start production server
CMD ["node", "apps/api/dist/main.js"]
