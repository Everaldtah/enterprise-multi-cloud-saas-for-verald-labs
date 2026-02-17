# Dockerfile for VeraldLabs API
# Stage-based multi-stage build for production optimization

# Stage 1: Base
FROM node:20-alpine AS base
WORKDIR /app

# Install build dependencies
RUN apk add --no-cache \
    postgresql-client \
    python3 \
    make \
    g++

# Copy package files
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/*/package*.json ./packages/*/

# Stage 2: Development
FROM base AS development
RUN npm ci -q
RUN npm run build --workspace=packages/common
RUN npm run build --workspace=packages/database
RUN npm run build --workspace=packages/auth

WORKDIR /app/apps/api
RUN npm ci -q

EXPOSE 3001
CMD ["npm", "run", "start:dev"]

# Stage 3: Dependencies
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

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production -q

# Copy built application
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/common/dist ./packages/common/dist
COPY --from=build /app/packages/database/dist ./packages/database/dist
COPY --from=build /app/packages/auth/dist ./packages/auth/dist
COPY --from=build /app/packages/database/prisma ./packages/database/prisma

# Copy package files
COPY apps/api/package*.json ./apps/api/
COPY packages/*/package*.json ./packages/*/

# Generate Prisma client
RUN npm run prisma:generate --workspace=packages/database

# Create non-root user
RUN addgroup -g 1001 -S veraldlabs && \
    adduser -S veraldlabs -u 1001 && \
    chown -R veraldlabs:veraldlabs /app

USER veraldlabs

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3001/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "apps/api/dist/main.js"]
