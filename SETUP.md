# SLMS Portal — Setup Guide

## Step 1: Buat Project di Supabase

1. Buka https://supabase.com dan login / daftar
2. Klik **"New Project"**
3. Isi:
   - Name: `slms-portal`
   - Database Password: (simpan ini!)
   - Region: pilih yang terdekat (Singapore)
4. Tunggu project selesai dibuat (~2 menit)

---

## Step 2: Jalankan SQL Schema

1. Di Supabase dashboard, klik **"SQL Editor"** di sidebar kiri
2. Klik **"New query"**
3. Copy seluruh isi file `schema.sql`
4. Paste ke SQL Editor
5. Klik **"Run"** (atau Ctrl+Enter)
6. Pastikan semua query berhasil (tidak ada error merah)

---

## Step 3: Buat User Pertama (Admin)

Di Supabase dashboard:
1. Buka **Authentication > Users**
2. Klik **"Add user" > "Create new user"**
3. Isi email dan password
4. Setelah user dibuat, buka **Table Editor > profiles**
5. Cari user yang baru dibuat, ubah kolom `role` dari `user` menjadi `admin`

---

## Step 4: Dapatkan API Keys

1. Di Supabase dashboard, klik **Settings > API**
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (jangan expose!)

---

## Step 5: Setup Next.js Project

```bash
# Clone / buat folder project
cd slms-portal

# Install dependencies
npm install

# Buat file .env.local (copy dari template)
cp .env.local.example .env.local

# Edit .env.local, isi dengan keys dari Step 4
nano .env.local   # atau buka dengan VS Code

# Jalankan development server
npm run dev

# Buka di browser
# http://localhost:3000
```

---

## Step 6: Import Data dari Google Sheets

### Cara 1: Export CSV dari Google Sheets, Import ke Supabase
1. Di Google Sheets, File > Download > CSV
2. Di Supabase: Table Editor > [nama tabel] > Import CSV
3. Map kolom Google Sheets ke kolom Supabase

### Cara 2: Pakai Script (untuk data besar)
```javascript
// scripts/import-mill.js — jalankan sekali untuk import data awal
const { createClient } = require('@supabase/supabase-js')
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

// Fetch dari Google Sheets API lama
const res = await fetch('https://script.google.com/macros/s/.../exec?action=getAll&sheet=mill')
const { data } = await res.json()

// Map field names (Google Sheets → Supabase column names)
const mapped = data.map(d => ({
  company_code: d['COMPANY CODE'],
  mill_name: d['MILL NAME'],
  company_name: d['COMPANY NAME'],
  group_name: d['GROUP NAME'],
  trader_name: d['TRADER NAME'],
  province: d['PROVINCE'],
  supplier_level: d['SUPPLIER LEVEL'],
  supplier_status: d['SUPPLIER STATUS'],
  buyer_no_buy_list: d['BUYER NO BUY LIST'],
  total_score: parseFloat(d['TOTAL SCORE']) || null,
  certification: d['CERTIFICATION'],
  recommendation_level: d['RECOMMENDATION LEVEL'],
  // ... tambah field lainnya
}))

// Insert dalam batch 100 row
for (let i = 0; i < mapped.length; i += 100) {
  await supabase.from('mills').insert(mapped.slice(i, i + 100))
  console.log(`Inserted ${i + 100} / ${mapped.length}`)
}
```

---

## Step 7: Deploy ke Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables di Vercel dashboard:
# Settings > Environment Variables
# Tambahkan semua dari .env.local
```

Atau:
1. Push code ke GitHub
2. Buka https://vercel.com/new
3. Import repository
4. Tambahkan env variables di "Environment Variables" section
5. Deploy

---

## Struktur File Project

```
slms-portal/
├── src/
│   ├── app/
│   │   ├── layout.tsx          ← Root layout
│   │   ├── page.tsx            ← Redirect login/dashboard
│   │   ├── globals.css
│   │   ├── login/
│   │   │   └── page.tsx        ← Halaman login
│   │   ├── dashboard/
│   │   │   ├── layout.tsx      ← Auth check + sidebar
│   │   │   └── page.tsx        ← Dashboard dengan stats
│   │   ├── mills/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx        ← Mill Onboarding Profile
│   │   ├── ttp/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx        ← TTM/TTP data
│   │   └── grievances/
│   │       ├── layout.tsx
│   │       └── page.tsx        ← Grievance management
│   ├── components/
│   │   └── layout/
│   │       └── Sidebar.tsx     ← Sidebar navigation
│   └── lib/
│       ├── supabase.ts         ← Browser client
│       ├── supabase-server.ts  ← Server client
│       └── types.ts            ← TypeScript types
├── schema.sql                  ← Database schema (jalankan di Supabase)
├── .env.local.example          ← Template env variables
├── package.json
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

---

## Menambahkan Submenu Baru

Cukup:
1. Buat folder baru di `src/app/nama-menu/`
2. Copy `layout.tsx` dari folder mills/ttp/grievances
3. Buat `page.tsx` dengan konten baru
4. Tambahkan ke array `menuItems` di `src/components/layout/Sidebar.tsx`

Selesai — tidak perlu ubah konfigurasi lain.
