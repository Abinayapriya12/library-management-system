-- Step 1: Create the database (run this first in PostgreSQL / DBeaver)
CREATE DATABASE library_management;

-- Step 2: Connect to the "library_management" database in DBeaver,
-- then run the CREATE TABLE statements below:
CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  author VARCHAR(100) NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  category VARCHAR(50),
  published_year INTEGER,
  quantity INTEGER NOT NULL,
  available_copies INTEGER NOT NULL
);

-- Step 3: Create the users table for Authentication and Role-Based Access Control
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'Student' CHECK (role IN ('Student', 'Admin')),
  reset_token VARCHAR(255),
  reset_token_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 4: Add password reset columns if users table already existed
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMP;
