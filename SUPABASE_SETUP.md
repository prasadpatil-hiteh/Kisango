# Supabase Database Setup Guide

Since we migrated from Firebase to Supabase, you need to create the following tables in your Supabase project.

## Quick Setup

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **SQL Editor**
4. Copy and paste the SQL below to create all tables at once

## SQL Schema

```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  address TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL,
  unit TEXT NOT NULL,
  seller TEXT NOT NULL,
  seller_id TEXT NOT NULL,
  email TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  rating NUMERIC,
  reviews INTEGER,
  description TEXT,
  image_id TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  location TEXT NOT NULL,
  salary TEXT NOT NULL,
  description TEXT NOT NULL,
  employer_id TEXT NOT NULL,
  email TEXT NOT NULL,
  employer_phone TEXT,
  crop TEXT,
  duration TEXT,
  workers_needed INTEGER NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Land Leases table
CREATE TABLE IF NOT EXISTS land_leases (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  area TEXT NOT NULL,
  price TEXT NOT NULL,
  description TEXT,
  landowner_id TEXT NOT NULL,
  email TEXT NOT NULL,
  image_id TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  order_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  total NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  items JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Wallet table
CREATE TABLE IF NOT EXISTS wallet (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  balance NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- KYC table
CREATE TABLE IF NOT EXISTS kyc (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  document_type TEXT NOT NULL,
  document_number TEXT NOT NULL,
  status TEXT NOT NULL,
  submission_date TIMESTAMP WITH TIME ZONE NOT NULL,
  document_file_name TEXT,
  photo_file_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Job Applications table
CREATE TABLE IF NOT EXISTS job_applications (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL,
  applicant_id TEXT NOT NULL,
  application_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL,
  resume_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## Table Name Mapping

The app uses **camelCase** in the code but queries use **snake_case** in Supabase. Here's the mapping:

| Code Reference | Supabase Table | Notes |
|---|---|---|
| users | users | User profiles |
| products | products | Marketplace products |
| jobs | jobs | Job listings |
| landLeases | land_leases | Land lease applications |
| orders | orders | Customer orders |
| wallet | wallet | User wallet balances |
| transactions | transactions | Wallet transaction history |
| kyc | kyc | KYC verification records |
| jobApplications | job_applications | Job application submissions |

## Important Notes

1. **Authentication**: Users table references `auth.users` from Supabase Auth. Make sure your auth setup is configured properly.

2. **RLS (Row Level Security)**: For production, enable RLS policies to restrict users to their own data. Example:
   ```sql
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
   
   CREATE POLICY "Users can view their own data"
   ON users FOR SELECT
   USING (auth.uid() = id);
   
   CREATE POLICY "Users can update their own data"
   ON users FOR UPDATE
   USING (auth.uid() = id);
   ```

3. **Foreign Keys**: Consider adding foreign key constraints:
   ```sql
   ALTER TABLE orders ADD CONSTRAINT fk_customer
   FOREIGN KEY (customer_id) REFERENCES users(id);
   
   ALTER TABLE wallet ADD CONSTRAINT fk_user
   FOREIGN KEY (user_id) REFERENCES users(id);
   ```

4. **Indexes**: For better performance, add indexes on frequently queried columns:
   ```sql
   CREATE INDEX idx_orders_customer_id ON orders(customer_id);
   CREATE INDEX idx_transactions_user_id ON transactions(user_id);
   CREATE INDEX idx_kyc_user_id ON kyc(user_id);
   ```

## Column Name Convention

The Supabase DB helper functions in `lib/supabase/db.ts` use **camelCase** in the TypeScript code (e.g., `userId`, `customerId`) but query with **snake_case** table names. The `.from("table_name")` calls handle the actual table queries.

## Testing

After creating the tables:

1. Check the **Table Editor** in Supabase to verify all tables exist
2. Try placing a test order in the app
3. Check browser console for any error messages
4. Navigate to **SQL Editor** > **Data** to view inserted records

## Troubleshooting

- **"table does not exist"**: Run the SQL schema above
- **"permission denied"**: Check RLS policies or ensure your anon key has insert/update permissions
- **"column does not exist"**: Verify column names match exactly (snake_case in Supabase)
- **Type mismatch errors**: Ensure data types match (e.g., NUMERIC for prices, TIMESTAMP for dates)

## Seeding Initial Data

To seed sample products, jobs, and lands, update `lib/seed.ts` to use Supabase instead of Firebase (future improvement).
