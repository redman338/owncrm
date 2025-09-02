#!/bin/bash

# OwnCRM Deployment Script
set -e

echo "🚀 Starting OwnCRM deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your configuration before continuing."
    echo "   At minimum, update NEXTAUTH_SECRET and POSTGRES_PASSWORD"
    read -p "Press Enter to continue after updating .env file..."
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p backups docker/nginx/logs docker/nginx/ssl uploads

# Build and start services
echo "🔨 Building and starting services..."
docker-compose down
docker-compose build --no-cache app
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run database migrations
echo "🗄️ Running database migrations..."
docker-compose exec -T app npx prisma migrate deploy

# Seed the database
echo "🌱 Seeding database with initial data..."
docker-compose exec -T app npm run db:seed

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

# Display success message
echo ""
echo "✅ OwnCRM has been deployed successfully!"
echo ""
echo "🌐 Access the application at: http://localhost:3000"
echo "🔐 Database is running on: localhost:5432"
echo "📊 Redis is running on: localhost:6379"
echo ""
echo "📋 Useful commands:"
echo "  docker-compose logs -f app     # View application logs"
echo "  docker-compose logs -f postgres # View database logs"
echo "  docker-compose down            # Stop all services"
echo "  docker-compose up -d           # Start all services"
echo ""
echo "🔧 For development:"
echo "  npm install                    # Install dependencies locally"
echo "  npm run dev                    # Run in development mode"
echo ""
echo "📦 For backups:"
echo "  docker-compose run --rm backup # Create database backup"
echo ""

# Remind about security
echo "🔒 Security reminders:"
echo "  - Change default passwords in .env file"
echo "  - Configure SSL certificates for production"
echo "  - Set up firewall rules"
echo "  - Regular database backups"
echo ""
echo "Happy financial management! 💰"