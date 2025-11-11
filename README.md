
  # Helpmate

  Helpmate is a React + Vite app that connects elders who need help with local volunteers.

  Key features
  - Supabase-based authentication (elder / volunteer roles)
  - Role-based routing and dashboards for elders and volunteers
  - Create and view help requests, accept and track tasks
  - Nearby requests view for volunteers and a progress tracker
  - Reusable UI primitives (Radix + custom wrappers)

  ## Local setup

  1. Install dependencies:

    npm install

  2. Create environment file:

    - Copy `.env.example` to `.env` and fill in your Supabase project ID and public anon key.

     cp .env.example .env

    - The app expects these variables:
     - VITE_SUPABASE_PROJECT_ID
     - VITE_SUPABASE_ANON_KEY

  3. Run the dev server:

    npm run dev

    The app uses the configured Vite server port (default 3000). A `preview` script is available:

    npm run preview

  ## Notes & recommendations

  - The Supabase anon key is safe to use in the browser, but keep any service_role keys out of the client.
  - `.env` is in `.gitignore` so local secrets won't be committed. Use `.env.example` to share variable names.
  - If you change the Supabase project, update the `.env` values accordingly.

  ## Next improvements you may want

  - Add tests and linting (Vitest / ESLint)
  - Add CI pipeline for builds and previews
  - Consider moving server function URLs to environment variables if you use multiple environments
  