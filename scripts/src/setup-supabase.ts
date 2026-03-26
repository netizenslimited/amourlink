/**
 * AmourLink Supabase Setup
 * Creates: profiles table, RLS policies, profile-photos storage bucket
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const ANON_KEY = process.env.SUPABASE_ANON_KEY!;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
}

console.log("🚀 AmourLink Supabase Setup");
console.log("Project URL:", SUPABASE_URL);

const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ── STEP 1: Check if profiles table exists ───────────────────────────────────
async function checkProfilesTable(): Promise<boolean> {
  const { error } = await adminClient.from("profiles").select("id").limit(1);
  return !error;
}

// ── STEP 2: Create storage bucket ────────────────────────────────────────────
async function setupStorageBucket() {
  console.log("\n📦 Setting up storage bucket...");

  // Check if bucket exists first
  const { data: existing } = await adminClient.storage.getBucket("profile-photos");

  if (existing) {
    console.log("  ✅ Bucket 'profile-photos' already exists");
    // Ensure it's public
    const { error: updateErr } = await adminClient.storage.updateBucket("profile-photos", {
      public: true,
      fileSizeLimit: 5242880,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    });
    if (updateErr) {
      console.log("  ⚠️  Could not update bucket:", updateErr.message);
    } else {
      console.log("  ✅ Bucket confirmed public");
    }
    return;
  }

  const { data, error } = await adminClient.storage.createBucket("profile-photos", {
    public: true,
    fileSizeLimit: 5242880,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  });

  if (error) {
    console.log("  ❌ Bucket creation error:", error.message);
  } else {
    console.log("  ✅ Bucket 'profile-photos' created (public)");
  }
}

// ── STEP 3: Try to create table via direct REST calls to pg ──────────────────
async function tryCreateTableViaManagementAPI(): Promise<boolean> {
  const projectRef = SUPABASE_URL.replace("https://", "").replace(".supabase.co", "");

  const sql = `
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

    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Public read'
      ) THEN
        CREATE POLICY "Public read" ON public.profiles FOR SELECT USING (true);
      END IF;
    END $$;

    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Own insert'
      ) THEN
        CREATE POLICY "Own insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
      END IF;
    END $$;

    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Own update'
      ) THEN
        CREATE POLICY "Own update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
      END IF;
    END $$;
  `;

  // Try Supabase Management API
  const res = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: sql }),
  });

  if (res.ok) {
    return true;
  }

  console.log("  Management API response:", res.status);
  return false;
}

// ── STEP 4: Try via pg package ────────────────────────────────────────────────
async function tryCreateTableViaPg(): Promise<boolean> {
  // Build supabase postgres connection string from URL
  const projectRef = SUPABASE_URL.replace("https://", "").replace(".supabase.co", "");
  
  // Supabase direct connection format
  const pgUrl = `postgresql://postgres.${projectRef}:${SERVICE_ROLE_KEY}@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;
  
  try {
    const { default: pg } = await import("pg");
    const client = new pg.Client({ connectionString: pgUrl, ssl: { rejectUnauthorized: false } });
    
    await client.connect();
    console.log("  ✅ Connected to Supabase PostgreSQL directly");
    
    await client.query(`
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
    `);
    
    await client.query(`ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;`);
    
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Public read') THEN
          CREATE POLICY "Public read" ON public.profiles FOR SELECT USING (true);
        END IF;
      END $$;
    `);
    
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Own insert') THEN
          CREATE POLICY "Own insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
        END IF;
      END $$;
    `);
    
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Own update') THEN
          CREATE POLICY "Own update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
        END IF;
      END $$;
    `);
    
    await client.end();
    return true;
  } catch (e: any) {
    console.log("  Direct pg connection failed:", e.message?.substring(0, 100));
    return false;
  }
}

async function main() {
  // Step 1: Create storage bucket (always works with service role)
  await setupStorageBucket();

  // Step 2: Check if table already exists
  console.log("\n🗄️  Checking profiles table...");
  const tableExists = await checkProfilesTable();

  if (tableExists) {
    console.log("  ✅ profiles table already exists and accessible");
  } else {
    console.log("  Table not found, attempting to create...");

    // Try Management API first
    const mgmtSuccess = await tryCreateTableViaManagementAPI();
    if (mgmtSuccess) {
      const exists2 = await checkProfilesTable();
      if (exists2) {
        console.log("  ✅ profiles table created successfully via Management API!");
      }
    } else {
      // Try direct pg connection
      const pgSuccess = await tryCreateTableViaPg();
      if (pgSuccess) {
        const exists3 = await checkProfilesTable();
        if (exists3) {
          console.log("  ✅ profiles table created successfully via direct connection!");
        }
      } else {
        console.log("\n  ⚠️  Could not auto-create table.");
        console.log("  Please run this SQL in Supabase SQL Editor:");
        console.log("  → https://supabase.com/dashboard/project/dwohqxwnrycxoxkzkdtr/sql/new\n");
        console.log(`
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
CREATE POLICY "Public read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Own insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Own update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
        `);
      }
    }
  }

  // Final check
  console.log("\n🔍 Final verification...");
  const finalCheck = await checkProfilesTable();
  if (finalCheck) {
    console.log("  ✅ profiles table: READY");
  } else {
    console.log("  ❌ profiles table: NOT READY (run SQL manually)");
  }

  // Storage bucket check
  const { data: bucket } = await adminClient.storage.getBucket("profile-photos");
  if (bucket) {
    console.log("  ✅ storage bucket: READY (public:", bucket.public, ")");
  } else {
    console.log("  ❌ storage bucket: NOT READY");
  }

  console.log("\n🎉 Setup complete!\n");
}

main().catch(console.error);
