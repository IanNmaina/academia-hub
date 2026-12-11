# Academia Hub Django service

This is a separately deployable Django REST Framework service. Lovable hosts the React/TanStack site; it does not host the Python process. No student profile table is created, per the owner's latest decision.

## Local development

```sh
cd backend
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
export DJANGO_DEBUG=true
python manage.py migrate
python manage.py setup_roles
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

Set `VITE_DJANGO_API_URL=http://127.0.0.1:8000` for local React development. The origin must be listed in `CORS_ALLOWED_ORIGINS`. Local email uses an in-memory mail backend; tests inspect sent messages. For interactive testing, explicitly configure an SMTP test mailbox. Default preview has no API URL and therefore uses clearly marked samples; account submission is disabled.

## Production deployment

1. Deploy `backend/` to a Python-capable host with PostgreSQL and HTTPS.
2. Install requirements and supply values from `.env.example` through the host's secret settings. Never commit a `.env` file.
3. Set `DJANGO_DEBUG=false`, a randomly generated `DJANGO_SECRET_KEY`, `DATABASE_URL`, `DJANGO_ALLOWED_HOSTS`, the exact published `FRONTEND_URL`, and matching `CORS_ALLOWED_ORIGINS`. Wildcard origins are not allowed. Database TLS configuration is supplied in the database URL according to the chosen host.
4. Configure SMTP (`EMAIL_HOST`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_PORT`, `DEFAULT_FROM_EMAIL`). Registration stays unavailable without production email configuration.
5. Run `python manage.py migrate`, `python manage.py setup_roles`, `python manage.py createsuperuser`, and `python manage.py collectstatic --noinput`. Serve `staticfiles/` via the Python host's static-file service or CDN; it is required for Django's separate administration UI.
6. Start `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`. Trust only the host's HTTPS reverse proxy, which must replace rather than pass through `X-Forwarded-Proto`.
7. Set the React project's public `VITE_DJANGO_API_URL` to the HTTPS service origin, then republish the React site. This is a public origin, not a secret.
8. Enter verified opportunities through `/django-admin/`. A non-sample published opportunity requires an official application URL. No real scholarships are invented or seeded.
9. Verify confirmation/reset mail, account sign-in, saving, application updates, and administrator access end-to-end on the final origins.
10. Configure edge-level abuse protection, backups, monitoring and an operational deadline-reminder scheduler before public launch. No ad-hoc rate limiter is implemented.

## API

The browsable DRF API is at `/api/`. All bodies use JSON. Pagination returns `count`, `next`, `previous`, `results`. For authenticated calls pass `Authorization: Token <token>` over HTTPS.

| Method                | Path                                         | Access / purpose                                                                  |
| --------------------- | -------------------------------------------- | --------------------------------------------------------------------------------- |
| POST                  | `/api/auth/register/`                        | Public; email + password; creates inactive account and sends verification email   |
| POST                  | `/api/auth/verify-email/`                    | Public; signed token; activates account                                           |
| POST                  | `/api/auth/login/`                           | Public; email + password; returns token only for active account                   |
| POST                  | `/api/auth/logout/`                          | Signed in; revokes token                                                          |
| GET                   | `/api/auth/account/`                         | Signed in; email and staff flag only                                              |
| POST                  | `/api/auth/password-reset/`                  | Public; generic response to prevent email enumeration                             |
| POST                  | `/api/auth/password-reset-confirm/`          | Public; uid, token, password; validates token and revokes existing login tokens   |
| GET                   | `/api/scholarships/`                         | Public published/unexpired list; q, level, country, funding, category, sort, page |
| GET                   | `/api/scholarships/{id}/`                    | Public published record; staff permissions allow draft access                     |
| GET                   | `/api/scholarships/featured/`                | Public featured list                                                              |
| GET                   | `/api/scholarships/categories/`              | Public categories                                                                 |
| POST/PATCH/DELETE     | `/api/scholarships/` / `{id}/`               | Model-specific Django administrator permission                                    |
| GET/POST/DELETE       | `/api/student/saved-scholarships/` / `{id}/` | Signed in; owner-only records, duplicate saves rejected                           |
| GET/POST/PATCH/DELETE | `/api/applications/` / `{id}/`               | Signed in; owner-only tracking; status choices validated                          |
| GET                   | `/api/student/dashboard/`                    | Signed in; counts, statuses, upcoming saved deadlines, notifications              |
| GET                   | `/api/resources/` / `{slug}/`                | Public published resource content                                                 |
| GET                   | `/api/notifications/`                        | Signed in; owner-only notifications                                               |
| POST                  | `/api/notifications/{id}/read/`              | Signed in; mark own notification read                                             |
| GET                   | `/api/admin/dashboard/`                      | Staff-only platform counts                                                        |

## Permissions and scope

Super administrator uses Django superuser. Administrator and Content Manager groups grant model permissions through `setup_roles`; `is_staff` controls access to management overview and Django administration. Ordinary students cannot change scholarship records. Private saved/application/notification records are filtered by the authenticated owner on every path. React guards are not trusted as authorization.

The React management overview supports counts, publication, featuring and title changes. Full record creation/deletion and resource management are provided by the separate Django administration UI, not a complete React replacement yet. Expanded React management modules, newsletter collection, testimonial administration, scheduled outbound reminders and analytics reports remain unfinished. Profiles and personalized recommendations are deliberately deferred. Student application statuses do not submit applications to providers.

Authentication tokens stay in React memory and are cleared at sign-out or reload; no personal records are stored in browser storage. A persistent-session design, expiring tokens, resend-verification and operational abuse protection should be reviewed before production launch.

## Tests

```sh
DJANGO_DEBUG=true python manage.py test api
python manage.py check
python manage.py check --deploy
```

Tests cover public publication/expiration filters, combined search filters, confirmation-before-login, weak passwords, recovery tokens, administrator writes, owner-only saved records/application statuses, duplicate saves, and no profile creation.
