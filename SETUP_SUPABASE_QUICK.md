# 🚀 Supabase Setup - 3 Step Quick Start

## Step 1: Open Supabase Dashboard
Go to https://supabase.com/dashboard and select your Kisango project

## Step 2: Open SQL Editor
Click **SQL Editor** → Click **New Query**

## Step 3: Copy & Run SQL
1. Open file: `setup-supabase.sql` (in project root)
2. Copy ALL content
3. Paste into Supabase SQL Editor
4. Click **Run** button (green play icon)
5. Wait for "Success" message ✅

## Done! 
Your database is ready. The app will now work with:
- ✅ User profiles
- ✅ Products & marketplace
- ✅ Jobs & applications
- ✅ Land leases
- ✅ Orders & checkout
- ✅ Wallet & transactions
- ✅ KYC verification

## Troubleshooting

**Error: "relation already exists"**
- Tables already created, you can safely ignore

**Error: "permission denied"**
- Make sure you're logged into Supabase as the project owner

**Tables created but app still errors**
- Refresh the browser
- Check browser console for specific error messages
- Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are correct in .env

## What Got Created

| Table | Purpose |
|-------|---------|
| `users` | User profiles (extends auth) |
| `products` | Marketplace listings |
| `jobs` | Job postings |
| `land_leases` | Land lease applications |
| `orders` | Customer orders |
| `wallet` | Wallet balances |
| `transactions` | Transaction history |
| `kyc` | KYC verification |
| `job_applications` | Job applications |
