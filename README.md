# Multi-Vendor Management System (MVMS)

A comprehensive multi-tenant, multi-vendor management system built with modern technologies.

## 🏗️ Architecture

### Backend
- **Node.js** with **Express.js**
- **GraphQL** with **Apollo Server** and **GraphQL Yoga**
- **Prisma ORM** with **PostgreSQL**
- **Redis** for caching and pub/sub
- **JWT** authentication with role-based access control
- **Winston** for logging

### Frontend
- **React 18** with **TypeScript**
- **Vite** for fast development and building
- **Apollo Client** for GraphQL data management
- **Tailwind CSS** for styling
- **ShadCN UI** components
- **Zustand** for state management

### Infrastructure
- **Docker Compose** for container orchestration
- **PostgreSQL** database
- **Redis** for caching and pub/sub
- Health checks and monitoring

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL (if running locally)
- Redis (if running locally)

### Using Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mvms
   ```

2. **Copy environment configuration**
   ```bash
   cp .env.example .env
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Access the applications**
   - Frontend: http://localhost:5173
   - Backend GraphQL: http://localhost:4000/graphql
   - Backend Health Check: http://localhost:4000/health
   - Database: localhost:5432
   - Redis: localhost:6379

### Local Development

#### Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📋 Features

### Core Features
- **Multi-tenant Architecture**: Organizations are isolated from each other
- **Role-based Access Control**: Super Admin, Org Admin, User roles
- **Multi-vendor Support**: Multiple vendors per organization
- **Product Management**: Full CRUD operations with categories
- **Order Management**: Complete order lifecycle management
- **Real-time Updates**: GraphQL subscriptions for live data
- **Comprehensive API**: GraphQL API with queries, mutations, subscriptions

### Authentication & Security
- JWT-based authentication
- Password hashing with bcryptjs
- CORS configuration
- Helmet security headers
- Rate limiting
- Audit logging

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Database
DATABASE_URL=postgresql://mvms_user:mvms_password@postgres:5432/mvms_db
POSTGRES_DB=mvms_db
POSTGRES_USER=mvms_user
POSTGRES_PASSWORD=mvms_password

# Redis
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Server
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

#### Frontend (.env)
```env
VITE_GRAPHQL_ENDPOINT=http://localhost:4000/graphql
VITE_WS_ENDPOINT=ws://localhost:4000/graphql
```

## 🗂️ Project Structure

```
mvms/
├── docker-compose.yml          # Docker Compose configuration
├── docker-compose.dev.yml      # Development overrides
├── .env.example                # Environment variables template
├── backend/
│   ├── Dockerfile              # Backend container configuration
│   ├── package.json            # Backend dependencies
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── init.sql           # Database initialization
│   └── src/
│       ├── config/             # Configuration files
│       ├── middleware/         # Express middleware
│       ├── context/            # GraphQL context
│       ├── schema/             # GraphQL schema definitions
│       ├── resolvers/          # GraphQL resolvers
│       ├── routes/             # Express routes
│       └── index.js            # Server entry point
└── frontend/
    ├── Dockerfile              # Frontend container configuration
    ├── package.json            # Frontend dependencies
    ├── vite.config.ts          # Vite configuration
    ├── tailwind.config.js      # Tailwind CSS configuration
    ├── tsconfig.json           # TypeScript configuration
    └── src/
        ├── components/         # Reusable React components
        ├── hooks/              # Custom React hooks
        ├── layouts/            # Layout components
        ├── lib/                # Utility functions
        ├── pages/              # Page components
        ├── store/              # State management
        ├── App.tsx             # Main App component
        └── main.tsx            # Entry point
```

## 🔐 User Roles

### Super Admin
- Access to all organizations
- System-wide administration
- User management across organizations

### Org Admin
- Full access within their organization
- User management within their organization
- Vendor and product management
- Order management

### User
- Limited access based on organization
- View products and place orders
- Basic profile management

## 📚 API Documentation

### GraphQL Endpoint
- **URL**: `http://localhost:4000/graphql`
- **GraphiQL**: Available in development mode

### Sample Queries

#### Login
```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    user {
      id
      email
      firstName
      lastName
      role
    }
  }
}
```

#### Get Organizations
```graphql
query GetOrganizations {
  organizations {
    id
    name
    slug
    status
    createdAt
  }
}
```

## 🐳 Docker Services

### Services Overview
- **postgres**: PostgreSQL database
- **redis**: Redis for caching and pub/sub
- **backend**: Node.js GraphQL server
- **frontend**: React development server

### Development vs Production
- Use `docker-compose.yml` for production
- Use `docker-compose -f docker-compose.yml -f docker-compose.dev.yml up` for development

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
npm run test:watch
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📈 Development

### Adding New Features
1. Update Prisma schema in `backend/prisma/schema.prisma`
2. Run `npx prisma generate` to update client
3. Add GraphQL types to `backend/src/schema/index.js`
4. Implement resolvers in `backend/src/resolvers/index.js`
5. Update frontend components as needed

### Database Migrations
```bash
cd backend
npx prisma migrate dev --name migration_name
```

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Ensure PostgreSQL is running
   - Check DATABASE_URL in environment variables
   - Verify database credentials

2. **Redis Connection Issues**
   - Ensure Redis is running
   - Check REDIS_URL environment variable

3. **Frontend Build Issues**
   - Clear node_modules and reinstall
   - Check TypeScript configuration
   - Verify environment variables

### Health Checks
- Backend health: http://localhost:4000/health
- Database connectivity is automatically tested
- Redis connectivity is automatically tested

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support, please create an issue in the repository or contact the development team.