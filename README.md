# Academia Hub

React 19 + TypeScript + TanStack Start/TanStack Router + Tailwind CSS v4 frontend, with a separately deployable Django REST Framework backend in `backend/`. The project's hosting fixes TanStack Router; React Router was not installed. Django is not replaced with Lovable Cloud.

## Run locally

### Prerequisites

- Bun and Node.js 22 or later for the frontend.
- Python 3.10 or later for Django; PostgreSQL is required for production. Local development defaults to SQLite.
- Run the following commands from the cloned repository root in a Bash-compatible terminal (macOS, Linux, or Windows WSL).

### Frontend only (sample catalog)

```sh
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Open **http://localhost:8080**. Leave `VITE_DJANGO_API_URL` empty in `.env.local` to explore the sample catalog without Django. Account forms are disabled in this mode.

### Images outside Lovable (local development and Vercel)

The `.asset.json` files are CDN pointers, not image files. Their `/__l5e/assets-v1/…` URLs are served by Lovable infrastructure; a clone on your computer or Vercel does not provide that endpoint. A private Lovable preview cannot be used as a public image CDN.

Download the **academia-hub-local-images.zip** bundle supplied in the project chat. From the repository root, extract it (replace the example download path with the actual file location):

```sh
unzip ~/Downloads/academia-hub-local-images.zip -d .
```

This creates `public/media/academia-hub-logo.png` and `public/media/campus-students.png`. Add this line to `.env.local`, then restart the frontend:

```dotenv
VITE_MEDIA_BASE_URL=/media
```

```sh
bun run dev
```

Check **http://localhost:8080/media/academia-hub-logo.png** and **http://localhost:8080/media/campus-students.png**: both should display an image. The header, footer, account pages, and homepage use the same setting. The bundled favicon already works independently.

For Vercel, include the extracted `public/media` files in the repository you deploy and set `VITE_MEDIA_BASE_URL=/media` in Vercel's environment variables before deploying. Alternatively, upload these two files to your own public HTTPS media directory and set `VITE_MEDIA_BASE_URL` to that directory URL. No preview token or storage credentials belong in the frontend. Leave this setting empty when using Lovable hosting so its existing CDN pointers remain in use.

The preview works immediately with clearly labelled illustrative scholarships, search/filter/sort/pagination, details, six resource guides, responsive navigation, and informational pages. The supplied original shield logo is used in navigation, footer, and the square favicon. Primary brand color is exactly `#C2340E`.

### Full project (Django + frontend)

In a first terminal, start Django:

```sh
cd backend
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
export DJANGO_DEBUG=true
export FRONTEND_URL=http://localhost:8080
export CORS_ALLOWED_ORIGINS=http://localhost:8080
# Development only: print verification/reset emails to this terminal.
export EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
export DEFAULT_FROM_EMAIL=academia@academiahub.co.ke
python manage.py migrate
python manage.py setup_roles
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

The API is at **http://127.0.0.1:8000/api/** and Django administration is at **http://127.0.0.1:8000/django-admin/**. Add published opportunities through Django administration; the local database starts without verified scholarship records. The console email setting does not deliver real mail—use the verification/reset links printed in the Django terminal.

In a second terminal, from the repository root:

```sh
bun install --frozen-lockfile
VITE_DJANGO_API_URL=http://127.0.0.1:8000 bun run dev
```

Open **http://localhost:8080**. Alternatively, set `VITE_DJANGO_API_URL=http://127.0.0.1:8000` in `.env.local` and run `bun run dev`. Restart the frontend after changing this setting. Use `localhost:8080` consistently so the Django CORS settings match.

`backend/.env.example` is a reference only: Django reads process environment variables and does not automatically load a `.env` file. Configure them in your shell or hosting provider. Never commit secrets.

### Tests and production build

From the repository root:

```sh
bun run test --maxWorkers=2
bun run build
```

In the Django terminal, with the virtual environment active and the development variables above still set:

```sh
python manage.py test api
python manage.py check
```

## Connecting Django

Read `backend/README.md` for local/production setup and endpoint documentation. Supply `VITE_DJANGO_API_URL` as the public HTTPS Django service origin and republish. Without that setting, account forms are intentionally disabled and private dashboards show the sign-in form. With it, discovery loads live paginated REST results, opportunity saving/application tracking uses authenticated REST writes, and student/admin screens load their real data.

Student profiles and personalized matching are deferred per the owner's choice. Accounts collect only email/password. Authentication is held in memory rather than browser storage, so a reload requires sign-in again. Django email verification is required before login; password reset is a dedicated public page.

## Host the frontend on Vercel

Deploy the **repository root**, not `backend/`. This is a TanStack Start SSR app, not a static Vite SPA. Nitro is already installed and included by `@lovable.dev/vite-tanstack-config`; do not add duplicate TanStack, React, or Nitro plugins. See [Vercel's TanStack Start guide](https://vercel.com/docs/frameworks/full-stack/tanstack-start) and [build settings documentation](https://vercel.com/docs/builds/configure-a-build).

### Option A: Import the Git repository

1. Push the repository to your Git provider, then import it as a new project in Vercel.
2. Set the **Root Directory** to the repository root (`.`), and use these settings:

   | Setting          | Value                                                                                      |
   | ---------------- | ------------------------------------------------------------------------------------------ |
   | Framework Preset | TanStack Start if detected; otherwise Other                                                |
   | Install Command  | `bun install --frozen-lockfile`                                                            |
   | Build Command    | `bun run build`                                                                            |
   | Output Directory | Leave the override disabled; Nitro emits Vercel Build Output API files in `.vercel/output` |
   | Node.js Version  | 22.x or a newer supported version                                                          |

3. Add these environment variables for Production, and for Preview if needed:

   | Variable              | Value / purpose                                                                                                              |
   | --------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
   | `NITRO_PRESET`        | `vercel` — explicitly selects Vercel output outside Lovable                                                                  |
   | `VITE_DJANGO_API_URL` | Public HTTPS origin of the separately hosted Django service, without `/api` or a trailing slash; leave empty for sample mode |
   | `VITE_MEDIA_BASE_URL` | `/media` with the exported images included under `public/media`, or your own public HTTPS media directory                    |

4. Deploy. If you change `VITE_DJANGO_API_URL`, redeploy: it is compiled into the frontend at build time. Never put database passwords, Django secrets, or SMTP credentials in `VITE_*` variables.
5. Check the homepage and a direct visit/refresh to `/scholarships`. Do not set the output to `dist` or add a catch-all rewrite to `index.html`; Nitro supplies the SSR functions and routing.

The existing configuration supports Nitro target detection outside Lovable. `NITRO_PRESET=vercel` is intentionally ignored by Lovable's own build environment, which retains its required hosting target; build for Vercel on Vercel or your own machine.

### Option B: Deploy with the Vercel CLI

From your local repository root:

```sh
bunx vercel login
bunx vercel link
```

Configure the build settings and environment variables above in the linked Vercel project, then deploy:

```sh
# Preview deployment (built remotely on Vercel)
bunx vercel deploy
# Production deployment (built remotely on Vercel)
bunx vercel deploy --prod
```

To build Vercel output locally instead, first pull the Production settings:

```sh
bunx vercel pull --yes --environment=production
bunx vercel build --prod
bunx vercel deploy --prebuilt --prod
```

These are deployment instructions, not a verified Vercel deployment of this repository.

### Host and connect Django separately

This repository's Django service uses a long-running Gunicorn process. The Vercel frontend steps above do not deploy it. Follow [backend/README.md](backend/README.md) to deploy `backend/` to a Python-capable host with PostgreSQL, HTTPS, and SMTP.

On the Django host, configure all production variables in `backend/.env.example`, including:

- `DJANGO_DEBUG=false`, a private `DJANGO_SECRET_KEY`, and `DATABASE_URL`.
- `DJANGO_ALLOWED_HOSTS`: the Django hostname only, without `https://`.
- `FRONTEND_URL`: the exact production Vercel/custom-domain origin, including `https://`.
- `CORS_ALLOWED_ORIGINS`: the same frontend origin; use comma-separated exact origins if more than one is required. Do not allow arbitrary Vercel preview domains or wildcards.
- SMTP credentials and `DEFAULT_FROM_EMAIL` for actual verification and password-reset delivery.

From the deployed `backend/` directory, with the production environment configured:

```sh
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py setup_roles
python manage.py createsuperuser
python manage.py collectstatic --noinput
python manage.py check --deploy
gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
```

Your Python host must provide `PORT` (or use its assigned port), serve the collected static files, and correctly configure its HTTPS reverse proxy. Finally set `VITE_DJANGO_API_URL` in Vercel, redeploy the frontend, and verify registration emails, sign-in, saved opportunities, application tracking, and administrator access on the final domains.

## Current launch dependencies

The separately hosted Django URL, PostgreSQL, SMTP configuration, verified scholarship records, and review of legal drafts are still needed. The campus photo is AI-generated, and all preview scholarships are fictional demonstrations. No fabricated student testimonials are presented.

## Outstanding product scope

Expanded React administration (full CRUD/user/category/resource/newsletter/testimonial/settings/report modules), newsletter delivery, scheduled email reminders, and verified testimonial content remain unfinished. Complete scholarship/resource management can use Django administration after deployment. This version is a tested first implementation, not a claim that the full specification is production-ready.

`roadmap.md` records active work and launch dependencies. Tests: nine frontend tests and thirteen Django tests, plus browser checks of search/detail/resource and mobile navigation.
