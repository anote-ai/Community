# Community (Armor) — Codebase Setup

## What is Community (Armor)?

Community (also known internally as Armor) is the community and events hub for Anote, accessible at [community.anote.ai](https://anote.ai/community/). It provides users with a central place to engage with the Anote community, browse events, and stay up to date with announcements.

This repository contains the `frontend/` directory, a React application.

---

## Prerequisites

- **Node.js** 18 or higher
- **npm** (bundled with Node)

---

## Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/anote-ai/Community.git
   cd Community
   ```

2. Install dependencies:
   ```bash
   cd frontend && npm install --legacy-peer-deps
   ```

3. Copy the environment file (if applicable):
   ```bash
   cp .env.example .env
   ```
   Then fill in the required values (see [Environment Variables](#environment-variables) below).

4. Start the development server:
   ```bash
   npm start
   ```
   The app will be available at `http://localhost:3000`.

---

## Environment Variables

Create a `.env` file inside the `frontend/` directory (or at the repo root if using a shared config). The following variables are used:

| Variable | Description |
|---|---|
| `REACT_APP_BACK_END_HOST` | Base URL of the backend API |
| `REACT_APP_FRONT_END_HOST` | Public URL of the frontend (used for redirects, links, etc.) |

> **Note:** All React environment variables must be prefixed with `REACT_APP_` to be embedded in the build.

---

## Production Build

```bash
cd frontend
npm run build
```

The optimised static assets are output to `frontend/build/`. These are deployed to S3 and served via CloudFront.

### Served from anote.ai/community

The portal's canonical URL is **https://anote.ai/community/** — it's served
from a path on the main anote.ai CloudFront distribution rather than its own
subdomain (one domain collects all the SEO authority). `community.anote.ai` is
a legacy hostname that 301-redirects path-for-path (and
`community.anote.ai/community/x` → `anote.ai/community/x`). Edge routing and the
cut-over runbook live in `Anote-Landing-Page/infra/edge/README.md`.

How the app supports a base path:

- Build with `PUBLIC_URL=/community` (`PUBLIC_URL=/community npm run build`).
  The router's `basename` and every asset URL come from it; `npm start` still
  serves at `/`.
- **Reference files in `public/` as `process.env.PUBLIC_URL + "/file.png"`**,
  never `"/file.png"`. A test (`src/__tests__/PathRouting.test.js`) fails on
  absolute references.
- In-app navigation: use `<Link>`/`navigate()` (they honour the basename). Raw
  `<a href>`/`window.location` to an in-app path must prefix
  `process.env.PUBLIC_URL`.
- Portal pages live at the app root (`/events`, `/members`, …, i.e.
  `anote.ai/community/events`); `communityBase` is `""`. Old
  `/community/<page>` links redirect via `LegacyCommunityRedirect`. The old
  standalone event archive moved from `/events` to `/past-events`.
- Canonical/OG URLs use `COMMUNITY_URL` from `src/util/SEO.js`
  (`REACT_APP_SITE_URL`, default `https://anote.ai/community`).
- `npm run build` first generates `public/sitemap.xml` from the routes
  (`scripts/generate-sitemap.js`); the anote.ai sitemap index links to it.

---

## CI/CD

### Continuous Integration

CI runs automatically on **every pull request and push to `main`** via GitHub Actions (`.github/workflows/ci.yml`).

The CI job:
- Installs dependencies (`npm ci --legacy-peer-deps`)
- Runs lint and the Jest tests
- Runs the production build under `/community` (`PUBLIC_URL=/community npm run build`)

**Lint and build must pass before a PR can be merged.**

### Deployment

Deployment to **production runs automatically** after CI passes on `main`
(the Deploy workflow is triggered by the successful CI run and deploys that
exact commit). You can also run it by hand, e.g. for staging or to redeploy
without a code change, via the GitHub Actions UI:

1. Go to **Actions → Deploy** in this repository.
2. Click **Run workflow**.
3. Select the target environment (`production` or `staging`).
4. Click **Run workflow** to start the deploy.

The deploy workflow builds the React app twice:

1. `PUBLIC_URL=/community` → synced to `s3://$BUCKET/community/` (served at
   `anote.ai/community/`). `$BUCKET` is the `PATH_ROUTING_S3_BUCKET` variable,
   default `anote-frontend-landing-page` (the anote.ai bucket). AWS access is
   via GitHub OIDC with the shared deploy role: repository secret
   `AWS_ROLE_ARN`, whose trust policy must allow
   `repo:anote-ai@215381724/Community@1065272497:*` (access-key secrets are
   still accepted as a fallback). If the
   `PATH_ROUTING_CLOUDFRONT_DISTRIBUTION_ID` variable is set, `/community/*` is
   invalidated on the anote.ai distribution.
2. If the `S3_BUCKET_FRONTEND` secret is set and `LEGACY_SUBDOMAIN_DEPLOY` is not `false`, a root build is
   synced to the bucket root for `community.anote.ai` (excluding the
   `community/` prefix) and its distribution is invalidated. Set the variable
   to `false` once `community.anote.ai` redirects.

---

## Contribution Guidelines

Please open a pull request from a feature branch targeting `main`. Ensure the CI checks pass before requesting a review. Follow the existing code style and component structure when adding new features.
