# BRASSAY CONNECT

Worldwide marketplace for discovering businesses, services, and independent professionals.

## Stack
- Next.js App Router
- Supabase Auth and PostgreSQL
- Vercel deployment

## Setup
1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or publishable key).
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Run `npm install` and `npm run dev`.

Never put a Supabase service-role key in browser code.

## Roles
Customer, business owner, and independent worker sign-up are supported. Public listings are readable by everyone; listing creation and changes are restricted to the signed-in owner.
