# BRASSAY CONNECT — Native mobile app

This is a separate React Native / Expo application for Android and iPhone. The existing Next.js website and Vercel deployment remain unchanged.

## Backend

The app connects directly to the existing BRASSAY CONNECT Supabase project. It uses only the public publishable/anon key; never place a service-role key in a mobile app.

1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` using the same project used by the website.
3. Ensure the `public.listings` table and its RLS policies from `../supabase/schema.sql` are installed.
4. In Supabase Auth URL configuration, add the app's email-confirmation redirect scheme when configuring native deep-link handling. Until that is configured, users may complete confirmation through the existing website flow.

## Run and test

```sh
npm install
npx expo install --fix
npx expo start
```

Install Expo Go on an Android phone and scan the QR code to test the app during development. A development build is needed for native modules not included in Expo Go.

## Build installable apps with EAS

Create/link an Expo account and initialize the EAS project:

```sh
npm install -g eas-cli
eas login
eas init
```

Then build:

```sh
eas build --platform android --profile preview
eas build --platform ios --profile production
```

The Android preview profile is configured to produce an APK. The iOS build runs on Expo's cloud build service; publishing to the App Store requires Apple's Developer Program and App Store Connect setup. Google Play publishing requires a Play Console developer account.

## Current native MVP

- Browse approved worldwide business, service and professional listings.
- Search by name, category, description, city or country.
- Create an account as customer, business owner or independent worker.
- Sign in, request password reset and sign out.
- Submit a listing for review.

Payment checkout, messaging, push notifications, account deletion and end-to-end deep-link email confirmation are not yet implemented in this first mobile foundation.
