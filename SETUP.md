# Trails — Setup

## 1. Supabase

1. Go to supabase.com → New project
2. Once created, go to **Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret → `SUPABASE_SERVICE_ROLE_KEY`

3. Go to **SQL Editor** → paste and run `supabase/schema.sql`

4. Go to **Storage** → New bucket:
   - Name: `recordings`
   - Public: ✓ enabled
   - Then add a policy: "Allow public reads" on `SELECT` for everyone

## 2. .env.local

Fill in all values:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
API_SECRET=pick-any-long-random-string
RECORDING_TMP_PATH=/tmp/trails_recording.mp4
```

## 3. Run

```bash
npm run dev
```

- Record at: http://localhost:3000/record
- View trail at: http://localhost:3000

## 4. Sharing

Use [ngrok](https://ngrok.com) to share the timeline publicly while running locally:

```bash
ngrok http 3000
```

Share the `https://xxxx.ngrok.io` URL — the timeline is fully public.
