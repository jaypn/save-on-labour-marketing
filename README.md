# Save On Labour Workforce Suite — Final Completion Pack

This pack combines the **admin dashboard**, **worker mobile app**, and **marketing funnel** into one monorepo so you can finish building first and run everything together at the end.

## What is included
- `apps/admin` — Next.js admin dashboard
- `apps/mobile` — Expo worker mobile app
- `apps/marketing` — Next.js funnel / landing page
- `supabase/schema.sql` — database schema, RPCs, and supporting tables
- `supabase/seed.sql` — starter demo data

## Main completed areas in this pack
- stronger role-aware admin middleware and server role helper
- worker clock in/out validated in Supabase RPCs
- customers, projects, assignments, timesheets, payroll, paystubs, and invoices
- funnel page with:
  - About Save On Labour
  - Download Our App section
  - Contractor Login button
  - Request Demo form
- mobile app About tab with links back to funnel and dashboard
- admin sidebar links to funnel and app download section
- marketing lead storage table: `marketing_leads`

## Important honesty note
This is a **strong final MVP pack**, not a fully audited enterprise release. It is ready for local setup, demos, and finishing work, but you should still test each workflow end-to-end before live customer use.

## Quick start
### 1) Open the project in VS Code
Open the root folder.

### Run admin and marketing together
From the repo root:
```bash
npm install
npm run dev:all
```
This starts the admin app and marketing app together. By default, admin runs on `http://localhost:3000` and marketing runs on `http://localhost:3001`.

### 2) Install the admin app
```bash
cd apps/admin
npm install
npm run dev
```
Admin runs on `http://localhost:3000`.

### 3) Install the funnel site
```bash
cd apps/marketing
npm install
npm run dev
```
Marketing runs on `http://localhost:3001`.

### 4) Install the mobile app
```bash
cd apps/mobile
npm install
npm run start
```
Use Expo Go or an emulator.

### 5) Configure environment files
- copy `apps/admin/.env.example` to `apps/admin/.env.local`
- copy `apps/mobile/.env.example` to `apps/mobile/.env`
- copy `apps/marketing/.env.example` to `apps/marketing/.env.local`

### 6) Prepare Supabase
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Optionally run `supabase/seed.sql`.
4. Create your first auth user in Supabase Authentication.
5. Add that user to `user_profiles` as `admin`.
6. Link worker auth users to employee records using `employees.user_id`.

## Suggested final test flow
1. Create a customer.
2. Create a GPS-enabled jobsite.
3. Create a project linked to that customer and jobsite.
4. Assign a worker to the project.
5. Log into the mobile app with the worker account.
6. Clock in and clock out.
7. Approve the shift in Timesheets.
8. Process payroll.
9. Download a paystub.
10. Generate an invoice.
11. Open the funnel site and submit a Request Demo form.

## Useful links inside the apps
- Admin sidebar → **Open Funnel Page**
- Admin sidebar → **Worker App Download**
- Mobile tab → **About Save On Labour**
- Funnel buttons → **Download Our App** and **Contractor Login**

## Remaining polish after this pack
- deeper production testing
- final hosting/deployment setup
- App Store / Google Play publishing assets
- advanced audit trails and compliance review
- better notification flows
