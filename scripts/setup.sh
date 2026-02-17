#!/bin/bash
# VeraldLabs Backend - Setup Script
# Automates initial setup and configuration

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║   VeraldLabs Backend - Initial Setup                       ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check Node.js version
echo "🔍 Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 20+ required. Current: $(node -v)"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"

# Check Docker
echo "🔍 Checking Docker..."
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker not found. Install Docker or skip database setup."
    SKIP_DOCKER=true
else
    echo "✅ Docker found: $(docker --version)"
    SKIP_DOCKER=false
fi

# Check Docker Compose
if [ "$SKIP_DOCKER" = false ]; then
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        echo "⚠️  Docker Compose not found."
        SKIP_DOCKER=true
    else
        echo "✅ Docker Compose found"
    fi
fi

# Create .env if not exists
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
    echo ""
    echo "⚠️  IMPORTANT: Generate secure secrets:"
    echo "   openssl rand -base64 64  # For JWT_ACCESS_SECRET"
    echo "   openssl rand -base64 64  # For JWT_REFRESH_SECRET"
    echo ""
else
    echo "✅ .env file already exists"
fi

# Install dependencies
echo ""
echo "📦 Installing npm dependencies..."
npm install
echo "✅ Dependencies installed"

# Start Docker services
if [ "$SKIP_DOCKER" = false ]; then
    echo ""
    echo "🐳 Starting Docker services..."
    docker-compose up -d postgres redis

    echo "⏳ Waiting for services to be healthy..."
    sleep 10

    # Check if services are running
    if docker-compose ps | grep -q "Up"; then
        echo "✅ Docker services started"
    else
        echo "❌ Failed to start Docker services"
        exit 1
    fi
else
    echo ""
    echo "⚠️  Skipping Docker services. Start database manually."
fi

# Setup database
echo ""
echo "🗄️  Setting up database..."
npm run prisma:generate
npm run prisma:migrate || echo "⚠️  Migration failed or already applied"

# Optional: Seed database
read -p "🌱 Seed database with sample data? (y/N): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run prisma:seed
    echo "✅ Database seeded"
fi

# Build packages
echo ""
echo "🔨 Building packages..."
npm run build
echo "✅ Build complete"

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║   ✅ Setup Complete!                                       ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "🚀 Next steps:"
echo "   1. Edit .env with your configuration"
echo "   2. Run: npm run dev"
echo "   3. Open: http://localhost:3001/api/docs"
echo ""
