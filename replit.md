# AmourLink Workspace

## Overview

A dating/love-finding chat platform where users can sign up, pay a one-time KES 80 fee via Paystack, and connect with singles via WhatsApp.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/amourlink)
- **Backend**: Express 5 (artifacts/api-server)
- **Auth & DB**: Supabase (auth + profiles table + storage)
- **Payments**: Paystack (KES 80 one-time fee)
- **Routing**: Wouter

## Structure

```text
artifacts/
├── amourlink/          # React + Vite frontend (served at /)
│   └── src/
│       ├── pages/      # LandingPage, SignupPage, LoginPage, PaymentPage, ChatPage, etc.
│       ├── components/ # Logo, StepIndicator
│       └── lib/        # supabase.ts, auth.ts, profile.ts
└── api-server/         # Express API server (at /api)
    └── src/routes/
        ├── health.ts
        └── payment.ts  # POST /api/payment/verify — verifies Paystack payment
lib/
├── api-spec/           # OpenAPI spec
├── api-client-react/   # Generated React Query hooks
└── api-zod/            # Generated Zod schemas
```

## Key Pages / Routes

| Path | Page | Description |
|------|------|-------------|
| / | LandingPage | Welcome, get started or sign in |
| /signup | SignupPage | 3-step signup (Account Info → Personal Details → Security & Photo) |
| /login | LoginPage | Username or email + password |
| /payment | PaymentPage | KES 80 Paystack payment gate |
| /payment-success | PaymentSuccessPage | Shows success + WhatsApp link |
| /payment-failed | PaymentFailedPage | Retry option |
| /chat | ChatPage | Main chat page with WhatsApp button |

## WhatsApp Contact
- Number: 0134789765 (international: 254134789765)

## Supabase Setup Required

Run this SQL in Supabase SQL Editor:
https://supabase.com/dashboard/project/dwohqxwnrycxoxkzkdtr/sql/new

```sql
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  gender TEXT DEFAULT 'Male',
  county TEXT DEFAULT 'Nairobi',
  looking_for TEXT,
  profile_photo_url TEXT,
  payment_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);
```

Also create a storage bucket called `profile-photos` set to Public in Supabase Storage.

## Environment Variables

- `SUPABASE_URL` — Supabase project URL (secret)
- `SUPABASE_ANON_KEY` — Supabase anon/public key (secret)
- `PAYSTACK_SECRET_KEY` — Paystack secret key (secret)
- `PAYSTACK_PUBLIC_KEY` — Paystack public key (secret)
- `VITE_SUPABASE_URL` — Same as SUPABASE_URL (shared env, Vite-accessible)
- `VITE_SUPABASE_ANON_KEY` — Same as SUPABASE_ANON_KEY (shared env)
- `VITE_PAYSTACK_PUBLIC_KEY` — Paystack public key (shared env)
