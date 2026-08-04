# ExpoHub Feature Tracker

Aplikasi tracking fitur dan catatan untuk ExpoHub.

## Struktur Proyek

```
├── src/                    # Source code (React + TypeScript + Tailwind)
│   ├── components/          # Komponen UI
│   ├── lib/                 # API client, Supabase client, types
│   └── App.tsx              # Entry point aplikasi
├── supabase/
│   ├── migrations/          # Skema database (SQL migrations)
│   └── seed.sql             # Data awal database (32 baris data)
├── public/                  # Aset statis
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Setup environment variables (sudah ada di `.env`):
   - `VITE_SUPABASE_URL` — URL project Supabase
   - `VITE_SUPABASE_ANON_KEY` — Anon key Supabase

3. Jalankan database migrations:
   - Urutkan file di `supabase/migrations/` dan jalankan di Supabase SQL Editor

4. (Opsional) Load seed data:
   - Jalankan isi `supabase/seed.sql` di Supabase SQL Editor untuk mengisi data awal

5. Jalankan dev server:
   ```
   npm run dev
   ```

## Database

### Tabel: `notes`
- Menyimpan catatan harian/adjustment
- 16 baris data
- Kolom: id, title, content, category, status, priority, tags, items (JSONB), parent_id, created_at, updated_at
- RLS enabled

### Tabel: `feature_logs`
- Menyimpan log fitur yang dikerjakan
- 16 baris data
- Kolom: id, no (auto-increment), feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at
- RLS enabled

## Build

```
npm run build
```

Output ada di folder `dist/`.
