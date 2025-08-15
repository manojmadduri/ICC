# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/676bc682-9620-4651-8e67-2f63371620c1

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/676bc682-9620-4651-8e67-2f63371620c1) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/676bc682-9620-4651-8e67-2f63371620c1) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

---

## Access control (management vs regional)

Short summary of changes and how to maintain them.

- Files changed
  - src/contexts/AuthContext.tsx — set role/region in user metadata on sign up; sync on sign-in from management list; derive userRole from JWT.
  - src/lib/access.ts — new helpers: checkAccess and addRegionFilter (single source for client access checks and regional filtering).
  - src/components/auth/ProtectedRoute.tsx — router guard; regional users are redirected to /sales if they try to open other routes.
  - src/components/layout/Navbar.tsx — hides all pages except Sales for regional users; full menu for management.
  - src/components/sales/NewSalesVisitForm.tsx — queries use addRegionFilter; new customers automatically use the user’s region when regional.
  - Supabase SQL — new table and RLS policies (details below).

- Management email list (single source of truth)
  - Table: public.management_emails
  - Edit via Supabase Dashboard > Table Editor or SQL.

- Exact Supabase policies (by table)
  - Helper functions (Security Definer):
    - current_role(): returns 'management' if email is in management_emails or user has management role; else 'regional'.
    - current_region(): returns 'all' for management, or the user’s selected branch for regional.
  - customers
    - "customers management all" — FOR ALL USING (current_role()='management') WITH CHECK (current_role()='management')
    - "customers regional read" — FOR SELECT USING (current_role()='regional' AND region = current_region())
    - "customers regional update" — FOR UPDATE USING (current_role()='regional' AND region = current_region()) WITH CHECK (region = current_region())
  - sales_visits
    - "sales_visits management all" — FOR ALL USING (current_role()='management') WITH CHECK (current_role()='management')
    - "sales_visits regional read" — FOR SELECT USING (current_role()='regional' AND branch_name = current_region())
    - "sales_visits regional update" — FOR UPDATE USING (current_role()='regional' AND branch_name = current_region()) WITH CHECK (branch_name = current_region())
  - complaints
    - "complaints management all" — FOR ALL USING (current_role()='management') WITH CHECK (current_role()='management')
    - "complaints regional read" — FOR SELECT USING (current_role()='regional' AND branch_name = current_region())
    - "complaints regional update" — FOR UPDATE USING (current_role()='regional' AND branch_name = current_region()) WITH CHECK (branch_name = current_region())
  - car_documents
    - "car_documents management all" — FOR ALL USING (current_role()='management') WITH CHECK (current_role()='management')
    - "car_documents regional read" — FOR SELECT USING (current_role()='regional' AND EXISTS (SELECT 1 FROM complaints c WHERE c.complaint_number = car_documents.cir_number AND c.branch_name = current_region()))
    - "car_documents regional update" — FOR UPDATE USING (same EXISTS ...) WITH CHECK (same EXISTS ...)
  - customers_staging
    - "customers_staging management all" — FOR ALL USING (current_role()='management') WITH CHECK (current_role()='management')
  - management_emails
    - "Public can read management emails" — FOR SELECT USING (true)
    - "Only management can modify management emails" — FOR ALL USING (current_role()='management') WITH CHECK (current_role()='management')

- Helper functions (frontend)
  - checkAccess(user)
    - Reads role/region from JWT metadata; returns { role, region, isManagement, canAccessRoute(pathname) }.
    - Back-compat: if region is 'ICC MANAGEMENT' it treats as management.
  - addRegionFilter(table, baseQuery, claims)
    - Adds eq on the correct region column (customers.region; sales_visits/complaints.branch_name) for regional users. No-op for management.

Maintenance tips
- To add/remove management emails, update the public.management_emails table; changes apply on next sign-in.
- To extend regional filtering to more queries, wrap the Supabase query builder with addRegionFilter before executing.
- Route guarding is centralized in ProtectedRoute using checkAccess.
