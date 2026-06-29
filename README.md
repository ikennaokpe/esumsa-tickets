# ESUMSA Dinner & Awards Night — Ticket System.

A full-stack ticket registration and entry scanning system built with Next.js, Google Sheets, and Resend.

---

## Features
- Generate guest tickets with QR codes
- Automatically email tickets to guests (beautiful HTML email)
- Log all registrations to Google Sheets (name, email, phone, tier, ticket ID, date)
- Scan QR codes at the venue entrance for instant verification
- Live entry stats (scanned / valid / invalid / registered)
- Manual ticket lookup by ID or guest name

---

## Setup Guide

### Step 1 — Google Sheets

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a **new project** (name it anything, e.g. "esumsa-tickets")
3. Search for **"Google Sheets API"** → Enable it
4. Go to **IAM & Admin → Service Accounts** → Create Service Account
   - Name it anything (e.g. "esumsa-sheets")
   - Click **Done**
5. Click your new service account → **Keys** tab → **Add Key → Create new key → JSON**
   - This downloads a `.json` file — keep it safe
6. Open [Google Sheets](https://sheets.google.com) → Create a new blank spreadsheet
   - Name it "ESUMSA Registrations" (or anything)
   - Copy the **Sheet ID** from the URL: `https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit`
7. Click **Share** on the sheet → paste in the **service account email** (from the JSON file, field: `client_email`) → give it **Editor** access

---

### Step 2 — Resend (Email)

1. Sign up at [resend.com](https://resend.com) — free tier = 3,000 emails/month
2. Go to **API Keys** → Create a new key → copy it
3. Go to **Domains** → Add your domain (e.g. `esumsa.org`) and follow the DNS steps
   - If you don't have a domain yet, use `onboarding@resend.dev` as the FROM address during testing

---

### Step 3 — GitHub

1. Create a new repo at [github.com](https://github.com) (name it `esumsa-tickets`)
2. In your terminal, inside this project folder:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/esumsa-tickets.git
git push -u origin main
```

---

### Step 4 — Vercel

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click **Add New Project** → Import your `esumsa-tickets` repo
3. Click **Environment Variables** and add all of these:

| Variable | Value |
|---|---|
| `GOOGLE_SHEET_ID` | The ID from your Google Sheet URL |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` from the downloaded JSON |
| `GOOGLE_PRIVATE_KEY` | `private_key` from the JSON (copy the entire value including `-----BEGIN...`) |
| `RESEND_API_KEY` | Your Resend API key |
| `EMAIL_FROM` | e.g. `tickets@yourdomain.com` or `onboarding@resend.dev` |

4. Click **Deploy** — Vercel builds and gives you a live URL like `esumsa-tickets.vercel.app`

---

## Your Live URLs

Once deployed:
- **Admin Portal**: `https://your-app.vercel.app/admin`
- **Entry Scanner**: `https://your-app.vercel.app/scan`

---

## Google Sheet Structure

The system auto-creates headers on the first ticket. Your sheet will look like:

| Name | Email | Phone | Ticket Type | Ticket ID | Date Registered |
|---|---|---|---|---|---|
| Chisom Okonkwo | chisom@example.com | +234... | VIP | TKT-A3F8K2 | 12 Jun 2025 |

You can add extra columns, charts, and filters directly in Google Sheets — the system only writes to columns A–F.

---

## Local Development

```bash
npm install
cp .env.example .env.local
# Fill in .env.local with your values
npm run dev
# Open http://localhost:3000
```
"# esumsa-tickets" 
"# esumsa-tickets" 
