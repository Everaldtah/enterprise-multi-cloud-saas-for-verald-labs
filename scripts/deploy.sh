#!/bin/bash
# VeraldLabs Backend - Deploy Script
# For Railway, Render, or Docker-based deployments

set -e

ENVIRONMENT=${1:-production}

echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║   VeraldLabs Backend - Deploy to $ENVIRONMENT         ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Build for production
echo "🔨 Building for production..."
npm run build

# Run tests (optional)
read -p "🧪 Run tests before deploying? (y/N): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run test
    echo "✅ Tests passed"
fi

# Deployment target
case $ENVIRONMENT in
    "railway")
        if ! command -v railway &> /dev/null; then
            echo "❌ Railway CLI not found. Install: npm install -g @railway/cli"
            exit 1
        fi

        echo "🚀 Deploying to Railway..."
        railway up
        ;;

    "render")
        if ! command -v render &> /dev/null; then
            echo "❌ Render CLI not found. Install: npm install -g @renderdev/cli"
            exit 1
        fi

        echo "🚀 Deploying to Render..."
        render deploy
        ;;

    "fly")
        if ! command -v fly &> /dev/null; then
            echo "❌ Fly CLI not found. Install: curl -L https://fly.io/install.sh | sh"
            exit 1
        fi

        echo "🚀 Deploying to Fly.io..."
        fly deploy
        ;;

    "docker")
        echo "🚀 Building Docker image..."
        docker build -t veraldlabs-backend:latest .

        echo "📦 Tagging image..."
        docker tag veraldlabs-backend:latest veraldlabs-backend:$(git rev-parse --short HEAD)

        echo "✅ Docker image built"
        echo "💡 Run: docker run -p 3001:3001 veraldlabs-backend:latest"
        ;;

    *)
        echo "❌ Unknown deployment target: $ENVIRONMENT"
        echo "   Available: railway, render, fly, docker"
        exit 1
        ;;
esac

echo ""
echo "✅ Deployment complete!"
echo ""
