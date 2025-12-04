-- Initialize database for Multi-Vendor Management System
-- This script creates initial database setup

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Set timezone
SET timezone = 'UTC';

-- The Prisma client will handle schema creation
-- This file ensures the database is properly initialized

-- Optionally, you can add any custom initial data here
-- For example, initial organization or user creation