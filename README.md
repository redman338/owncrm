# OwnCRM - Personal Multi-Source Financial Management System

A comprehensive CRM application designed to manage personal finances across multiple income sources including personal business, fixed employment, property rentals, and more.

## 🚀 Features

### Core Functionality
- **Multi-Source Income Tracking**: Manage different types of income sources with dynamic configuration
- **Transaction Management**: Record and categorize income and expenses
- **Bank Credits Management**: Track loans with automatic amortization calculations
- **Business Model Canvas**: Interactive planning tool for new ventures
- **Analytics Dashboard**: Comprehensive financial insights and reporting
- **Client & Project Management**: For business operations
- **Property Management**: Airbnb and rental property tracking

### Key Highlights
- **Scalable Architecture**: Easily add new income source types
- **Real-time Analytics**: Charts and graphs with Recharts
- **Responsive Design**: Works on desktop and mobile
- **Secure Authentication**: NextAuth.js with multiple providers
- **Production Ready**: Docker containerization with Nginx

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Radix UI** - Accessible components
- **Recharts** - Data visualization
- **Zustand** - State management

### Backend
- **Next.js API Routes** - Serverless functions
- **Prisma ORM** - Database ORM with PostgreSQL
- **NextAuth.js** - Authentication

### Infrastructure
- **PostgreSQL** - Primary database
- **Redis** - Caching and sessions
- **Docker & Docker Compose** - Containerization
- **Nginx** - Reverse proxy and load balancing

## 📋 Prerequisites

- Node.js 18.0 or higher
- Docker and Docker Compose
- PostgreSQL (if running without Docker)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd owncrm
```

### 2. Environment Setup

Copy the environment file and configure:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://owncrm_user:your_password@localhost:5432/owncrm?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-secret-here-generate-a-strong-one"
NEXTAUTH_URL="http://localhost:3000"

# Optional: Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 3. Development Setup

#### Option A: Docker Development (Recommended)

```bash
# Install dependencies
npm install

# Start the database services
docker-compose up postgres redis -d

# Run database migrations
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

#### Option B: Local Development

```bash
# Install dependencies
npm install

# Setup PostgreSQL database locally
# Update DATABASE_URL in .env to point to your local database

# Run database migrations
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

### 4. Production Deployment

#### Using Docker Compose (Recommended for VPS)

```bash
# Build and start all services
docker-compose up -d

# Run database migrations in the container
docker-compose exec app npx prisma migrate deploy
docker-compose exec app npm run db:seed
```

#### Manual VPS Setup

```bash
# Build the application
npm run build

# Run database migrations
npm run db:migrate

# Start the production server
npm run start
```

## 📚 Usage Guide

### First Time Setup

1. **Sign In**: Use the demo authentication (any email/password) or configure Google OAuth
2. **Add Income Sources**: Go to Sources → Add your different income streams
3. **Record Transactions**: Start logging your income and expenses
4. **Configure Categories**: Customize expense and income categories
5. **Explore Dashboard**: View your financial overview and analytics

### Key Features

#### Dynamic Income Sources

The system supports configurable income source types:

- **Personal Business**: Client management, project tracking, invoicing
- **Fixed Employment**: Salary tracking, benefits, deductions
- **Property Rental**: Reservation management, occupancy rates, expenses
- **Freelancing**: Hourly tracking, client management
- **E-commerce**: Order tracking, inventory, conversion rates
- **Investment**: Portfolio tracking, returns, dividends

#### Business Model Canvas

Interactive canvas for planning new ventures:

- 9 standard business model blocks
- Collaboration notes and comments
- Version history
- Industry-specific templates
- Financial projections integration

#### Bank Credits Management

Comprehensive loan tracking:

- Automatic amortization schedule generation
- Payment tracking and reminders
- Early payment calculations
- Impact analysis on cash flow

### API Endpoints

The application provides RESTful APIs:

```
GET    /api/transactions     - List transactions
POST   /api/transactions     - Create transaction
PUT    /api/transactions/:id - Update transaction
DELETE /api/transactions/:id - Delete transaction

GET    /api/sources          - List income sources
POST   /api/sources          - Create income source
PUT    /api/sources/:id      - Update income source
DELETE /api/sources/:id      - Delete income source

GET    /api/analytics        - Financial analytics
GET    /api/dashboard        - Dashboard data
```

## 🏗 Architecture

### Directory Structure

```
src/
├── app/                 # Next.js app router pages
├── components/          # React components
│   ├── ui/             # Base UI components
│   ├── layout/         # Layout components
│   ├── dashboard/      # Dashboard specific
│   ├── forms/          # Form components
│   └── charts/         # Chart components
├── lib/                # Utility libraries
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
└── store/              # Zustand state stores

prisma/
├── schema.prisma       # Database schema
└── seed.ts            # Database seeding

docker/
├── nginx/             # Nginx configuration
├── postgres/          # Database initialization
└── scripts/           # Deployment scripts
```

### Database Schema

The application uses a comprehensive database schema with support for:

- Multi-tenant user isolation
- Flexible transaction categorization
- Dynamic income source configuration
- Complex business relationships
- Financial projections and planning

Key entities:
- `Users` - Authentication and user management
- `Transactions` - Financial transactions with flexible categorization
- `IncomeSourceTypes` - Configurable income source templates
- `IncomeSources` - User-specific income sources
- `BankCredits` - Loan management with amortization
- `BusinessCanvas` - Business planning canvases
- `Clients`, `Projects`, `Properties` - Business entity management

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server
npm run lint            # Run ESLint
npm run type-check      # TypeScript type checking

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema changes to database
npm run db:migrate      # Run database migrations
npm run db:reset        # Reset database
npm run db:seed         # Seed database with sample data

# Docker
npm run docker:build    # Build Docker image
npm run docker:up       # Start Docker services
npm run docker:down     # Stop Docker services
```

### Adding New Income Source Types

1. **Create Migration**: Add new income source type to database
2. **Update Schema**: Modify Prisma schema if needed
3. **Create Template**: Define configuration template in `/src/lib/templates`
4. **Add UI Components**: Create forms and displays for the new type
5. **Update API**: Extend API handlers for new functionality

### Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL=                    # PostgreSQL connection string

# Authentication
NEXTAUTH_SECRET=                 # Secret for JWT signing
NEXTAUTH_URL=                   # Application URL

# Optional Features
GOOGLE_CLIENT_ID=               # Google OAuth client ID
GOOGLE_CLIENT_SECRET=           # Google OAuth client secret
REDIS_URL=                      # Redis connection (for production)
```

## 🚀 Deployment

### VPS Deployment with Docker

1. **Prepare VPS**:
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   sudo apt install docker.io docker-compose -y
   sudo usermod -aG docker $USER
   ```

2. **Deploy Application**:
   ```bash
   # Clone repository
   git clone <your-repo>
   cd owncrm
   
   # Configure environment
   cp .env.example .env
   # Edit .env with production values
   
   # Start services
   docker-compose up -d
   
   # Run migrations
   docker-compose exec app npx prisma migrate deploy
   docker-compose exec app npm run db:seed
   ```

3. **Setup SSL** (Optional):
   - Configure domain DNS to point to your VPS
   - Uncomment HTTPS section in `docker/nginx/nginx.conf`
   - Add SSL certificates to `docker/nginx/ssl/`

4. **Setup Backups**:
   ```bash
   # Create cron job for daily backups
   echo "0 2 * * * docker-compose -f /path/to/owncrm/docker-compose.yml run --rm backup" | crontab -
   ```

### Performance Optimization

- **Database Indexing**: Automatic indexes via Prisma schema
- **Caching**: Redis for session and data caching
- **CDN**: Nginx static file caching
- **Image Optimization**: Next.js automatic image optimization
- **Bundle Analysis**: Use `npm run build` to analyze bundle size

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

```
__tests__/
├── components/         # Component tests
├── pages/             # Page tests
├── api/               # API endpoint tests
└── utils/             # Utility function tests
```

## 📊 Monitoring

### Health Checks

The application includes built-in health checks:

- `/health` - Basic application health
- `/api/health` - API health with database connectivity
- Database connection monitoring
- Redis connectivity checks

### Logging

Structured logging with different levels:

- **Error**: Application errors and exceptions
- **Warn**: Performance issues and warnings
- **Info**: General application information
- **Debug**: Detailed debugging information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`npm test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow ESLint configuration
- Write tests for new features
- Update documentation for API changes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

1. **Documentation**: Check this README and inline code comments
2. **Issues**: Open a GitHub issue for bugs or feature requests
3. **Discussions**: Use GitHub Discussions for general questions

## 🚗 Roadmap

### Phase 1 (Current)
- ✅ Core CRM functionality
- ✅ Multi-source income tracking
- ✅ Basic analytics and reporting
- ✅ Docker deployment setup

### Phase 2 (Planned)
- [ ] Advanced reporting and export features
- [ ] Mobile app (React Native)
- [ ] Bank integration APIs
- [ ] Advanced business intelligence
- [ ] Multi-user support for teams

### Phase 3 (Future)
- [ ] Machine learning for expense categorization
- [ ] Cryptocurrency tracking
- [ ] Integration with accounting software
- [ ] Advanced forecasting and budgeting
- [ ] Multi-currency support

## 📋 Changelog

### v1.0.0 (Current)
- Initial release with core functionality
- Multi-source income tracking
- Business Model Canvas
- Bank credits management
- Docker deployment ready
- Comprehensive analytics dashboard# owncrm
