-- Initialize OwnCRM database
-- This script runs when the PostgreSQL container is first created

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Set timezone
SET timezone = 'UTC';

-- Create additional indexes for performance
-- These will be created after the Prisma migrations run
-- but we can prepare the database with some initial settings

-- Log the initialization
DO $$
BEGIN
    RAISE NOTICE 'OwnCRM database initialized successfully';
    RAISE NOTICE 'Extensions enabled: uuid-ossp, pgcrypto';
    RAISE NOTICE 'Timezone set to UTC';
END
$$;