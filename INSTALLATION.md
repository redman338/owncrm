# 📦 OwnCRM Installation Guide

This guide will walk you through setting up OwnCRM on your system.

## 🎯 Quick Installation

The fastest way to get OwnCRM running:

```bash
# Clone the repository
git clone <your-repository-url>
cd owncrm

# Run the automated deployment script
./deploy.sh
```

The script will:
- Check system requirements
- Create necessary directories
- Set up environment configuration
- Build and start all services
- Run database migrations
- Seed initial data

## 🔧 Manual Installation

If you prefer manual setup or need to customize the installation:

### Step 1: System Requirements

Ensure you have the following installed:
- **Node.js** 18.0 or higher
- **Docker** and **Docker Compose**
- **Git**

### Step 2: Clone and Setup

```bash
# Clone the repository
git clone <your-repository-url>
cd owncrm

# Install dependencies (for development)
npm install

# Create environment file
cp .env.example .env
```

### Step 3: Configure Environment

Edit the `.env` file with your settings:

```env
# Required: Generate a strong secret
NEXTAUTH_SECRET="your-very-long-secret-string-here"

# Required: Set a strong database password
POSTGRES_PASSWORD="your-database-password"

# Required: Your application URL
NEXTAUTH_URL="http://localhost:3000"

# Optional: Google OAuth credentials
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**Important**: Generate a strong `NEXTAUTH_SECRET`:
```bash
# Generate a random secret
openssl rand -base64 32
```

### Step 4: Start Services

```bash
# Start all services with Docker
docker-compose up -d

# Or for development (requires local PostgreSQL)
npm run dev
```

### Step 5: Initialize Database

```bash
# Run migrations
docker-compose exec app npx prisma migrate deploy

# Seed with sample data
docker-compose exec app npm run db:seed
```

## 🌐 Access the Application

1. **Web Interface**: http://localhost:3000
2. **Database**: localhost:5432 (if running locally)
3. **Redis**: localhost:6379 (if running locally)

## 🔐 First Login

The application uses demo authentication by default:

1. Go to http://localhost:3000
2. You'll be redirected to the login page
3. Enter **any email and password** - the system will create an account automatically
4. Or use Google OAuth if configured

## 📊 Initial Setup Checklist

After logging in, complete these setup steps:

### 1. Configure Income Sources
- Go to **Sources** → **Add New Source**
- Set up your different income streams:
  - Personal Business
  - Fixed Employment
  - Property Rentals
  - Investments
  - Freelancing

### 2. Set Up Categories
- Review and customize transaction categories
- Add subcategories specific to your needs
- Configure business vs personal expense categories

### 3. Add Your First Transactions
- Go to **Transactions** → **Add Transaction**
- Record some sample income and expenses
- Test the categorization system

### 4. Explore the Dashboard
- View financial summaries
- Check the analytics charts
- Review recent transactions

### 5. Optional: Business Planning
- Go to **Business Canvas** to plan new ventures
- Use the **Credits** section for loan management
- Set up **Clients** and **Properties** if applicable

## 🛠 Development Setup

For development work:

```bash
# Install dependencies
npm install

# Start PostgreSQL (via Docker)
docker-compose up postgres redis -d

# Run database setup
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

The development server will start at http://localhost:3000 with hot reloading.

## 🔄 Database Management

### Migrations

```bash
# Create a new migration
npm run db:migrate

# Deploy migrations
npm run db:push

# Reset database (careful!)
npm run db:reset
```

### Backups

```bash
# Create a backup
docker-compose run --rm backup

# Backups are stored in ./backups/ directory
```

### Seeding

```bash
# Seed with sample data
npm run db:seed
```

## 🐳 Docker Commands

Useful Docker commands for management:

```bash
# View logs
docker-compose logs -f app
docker-compose logs -f postgres

# Stop services
docker-compose down

# Restart specific service
docker-compose restart app

# Update and rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

## 🌍 Production Deployment

### VPS Deployment

1. **Prepare your VPS**:
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   
   # Install Docker Compose
   sudo apt install docker-compose -y
   ```

2. **Deploy the application**:
   ```bash
   # Clone on your VPS
   git clone <your-repo>
   cd owncrm
   
   # Configure production environment
   cp .env.example .env
   nano .env  # Edit with production values
   
   # Run deployment
   ./deploy.sh
   ```

3. **Configure domain and SSL** (optional):
   - Point your domain to your VPS IP
   - Update `docker/nginx/nginx.conf` with your domain
   - Add SSL certificates to `docker/nginx/ssl/`
   - Restart nginx: `docker-compose restart nginx`

### Environment Variables for Production

Update these in your production `.env`:

```env
# Use a strong, unique secret
NEXTAUTH_SECRET="your-production-secret-32-chars-minimum"

# Your production URL
NEXTAUTH_URL="https://your-domain.com"

# Strong database password
POSTGRES_PASSWORD="strong-database-password"

# Optional: Configure email for notifications
EMAIL_SERVER_HOST="smtp.your-provider.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your-email@domain.com"
EMAIL_SERVER_PASSWORD="your-email-password"
EMAIL_FROM="noreply@your-domain.com"
```

## 🔧 Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   # Check what's using the port
   lsof -i :3000
   
   # Kill the process or change port in docker-compose.yml
   ```

2. **Database connection failed**:
   ```bash
   # Check if PostgreSQL is running
   docker-compose ps postgres
   
   # Check database logs
   docker-compose logs postgres
   
   # Restart database
   docker-compose restart postgres
   ```

3. **Permission denied**:
   ```bash
   # Make sure scripts are executable
   chmod +x deploy.sh
   chmod +x docker/scripts/backup.sh
   ```

4. **Build fails**:
   ```bash
   # Clear Docker cache
   docker system prune -a
   
   # Rebuild without cache
   docker-compose build --no-cache
   ```

### Logs and Debugging

```bash
# Application logs
docker-compose logs -f app

# Database logs
docker-compose logs -f postgres

# All services logs
docker-compose logs -f

# Access application container
docker-compose exec app sh
```

## 🆘 Getting Help

If you encounter issues:

1. **Check the logs** first using the commands above
2. **Review the configuration** in `.env` and `docker-compose.yml`
3. **Search existing issues** in the GitHub repository
4. **Create a new issue** with:
   - Steps to reproduce
   - Error messages
   - System information
   - Log outputs

## ✅ Verification Checklist

After installation, verify everything works:

- [ ] Application loads at http://localhost:3000
- [ ] Can sign in with demo authentication
- [ ] Dashboard displays without errors
- [ ] Can create a new transaction
- [ ] Can add an income source
- [ ] Database is accessible and migrations completed
- [ ] Charts and analytics display correctly
- [ ] Docker services are running (if using Docker)

## 🔄 Updates

To update OwnCRM:

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Run any new migrations
docker-compose exec app npx prisma migrate deploy
```

## 🎉 You're All Set!

Once everything is installed and verified, you're ready to start managing your multi-source finances with OwnCRM!

Next steps:
- Read the [README.md](README.md) for detailed feature documentation
- Explore the application interface
- Set up your income sources and start tracking transactions
- Customize categories and settings to fit your needs

Happy financial management! 💰📊