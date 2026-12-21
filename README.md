# BRASSAY CONNECT

Worldwide marketplace for discovering businesses, services, and independent professionals.

## Platforms

- Web: Next.js App Router deployed on Vercel.
- Native mobile: React Native + Expo in `mobile/`, targeting Android and iPhone.
- Shared backend: Supabase Auth and PostgreSQL.

The mobile application is a separate native frontend. It does not replace or remove the existing website.

## Web setup

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or publishable key).
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Run `npm install` and `npm run dev`.

## Native mobile setup

See [mobile/README.md](mobile/README.md). The native app uses the same Supabase project and the public publishable/anon key, supplied as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Never put a Supabase service-role key in browser or mobile code.

## Roles and listings

Customer, business owner, and independent worker sign-up are supported. Public listings are readable by everyone; listing creation and changes are restricted by Supabase row-level security to the signed-in owner. New listings are submitted for review.
