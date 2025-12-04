import { createServer } from 'http';
import { createYoga } from 'graphql-yoga';
import { makeExecutableSchema } from '@graphql-tools/schema';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import Redis from 'ioredis';
import winston from 'winston';

// Import configurations and middleware
import { prisma } from './config/database.js';
import { redis } from './config/redis.js';
import { authMiddleware } from './middleware/auth.js';
import { createContext } from './context/index.js';

// Import schemas and resolvers
import { typeDefs } from './schema/index.js';
import { resolvers } from './resolvers/index.js';

// Import routes
import healthRoutes from './routes/health.js';

// Load environment variables
dotenv.config();

// Configure logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'mvms-backend' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// Create GraphQL schema
const schema = makeExecutableSchema({
  typeDefs,
  resolvers
});

// Create Yoga server
const yoga = createYoga({
  schema,
  context: createContext,
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
  },
  graphqlEndpoint: '/graphql',
  graphiql: process.env.NODE_ENV !== 'production',
  logging: {
    debug: (...args) => logger.debug(...args),
    info: (...args) => logger.info(...args),
    warn: (...args) => logger.warn(...args),
    error: (...args) => logger.error(...args)
  }
});

// Create HTTP server
const server = createServer((req, res) => {
  // Health check endpoint
  if (req.url === '/health') {
    healthRoutes(req, res);
    return;
  }

  // Apply security middleware
  helmet()(req, res, () => {
    // Apply CORS
    cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true
    })(req, res, () => {
      // Apply auth middleware for protected routes
      authMiddleware(req, res, () => {
        // Handle GraphQL requests
        yoga(req, res);
      });
    });
  });
});

// Start server
const PORT = process.env.PORT || 4000;

async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected successfully');

    // Test Redis connection
    await redis.ping();
    logger.info('Redis connected successfully');

    // Start HTTP server
    server.listen(PORT, () => {
      logger.info(`🚀 Server ready at http://localhost:${PORT}/graphql`);
      logger.info(`📊 GraphiQL available at http://localhost:${PORT}/graphql`);
      logger.info(`🏥 Health check available at http://localhost:${PORT}/health`);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT. Graceful shutdown...');
  
  await prisma.$disconnect();
  redis.disconnect();
  
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM. Graceful shutdown...');
  
  await prisma.$disconnect();
  redis.disconnect();
  
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the server
startServer();

export { logger };