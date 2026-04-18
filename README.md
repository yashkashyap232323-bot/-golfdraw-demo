# GolfDraw — Demo Version (No Supabase Required)

## ⚡ FASTEST DEPLOY — 5 Minutes

### Run locally:
```bash
npm install
npm run dev
# http://localhost:3000
```

### Deploy to Vercel:
```bash
npm install -g vercel
vercel login
vercel --prod
```

Then add env vars from .env.vercel in Vercel Dashboard → Settings → Environment Variables

## Demo Credentials
| Role  | Email                | Password  |
|-------|----------------------|-----------|
| Admin | admin@golfdraw.com   | Admin@123 |
| User  | james@golfdraw.com   | Admin@123 |
| User  | sarah@golfdraw.com   | Admin@123 |

## All Features Working
- User: Register, Login, Subscribe, Scores (1-45, max 5, no duplicates), Charity, Draw, Winners
- Admin: Stats, Users, Draw Engine (simulate+publish), Charities, Winner Verification
- No Supabase needed — uses in-memory mock database
