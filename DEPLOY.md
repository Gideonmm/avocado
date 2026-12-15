# Deploy to a server (Ubuntu VPS with Docker)

Not tested in the build environment, so expect to fix small things on first run.

1. Get a small Ubuntu VPS (1 GB RAM is enough to start) and a domain name. Add a DNS "A" record pointing your domain (for example avocado.yourdomain.com) to the server's IP.
2. On the server install Docker: `curl -fsSL https://get.docker.com | sh`
3. Copy this whole folder to the server (scp, git or WinSCP). You only need `backend/`, `docker-compose.yml`, `Caddyfile` and `.env.example`.
4. `cp .env.example .env` and edit it: set DOMAIN, a DB_PASSWORD (letters and numbers), a long SECRET_KEY and your COMPANY_CODE. The server refuses to start in production with the placeholder values.
5. `docker compose up -d --build`. Caddy gets the HTTPS certificate for your domain by itself.
6. Create the admin login: `docker compose exec web python manage.py createsuperuser`
7. Check `https://your-domain/dashboard/` and `https://your-domain/buyer/` in a browser.
8. In `app/eas.json` set `EXPO_PUBLIC_API_URL` to `https://your-domain/api`, remove the `usesCleartextTraffic` setting from `app/app.json`, then rebuild the APK: `eas build -p android --profile preview`.
9. Register the company account in the app with your COMPANY_CODE, then approve buyers from the dashboard.

Backups: `docker compose exec db pg_dump -U avocado avocado_db > backup.sql` (run it regularly and keep copies off the server).
Updating: copy the new `backend/` folder over, then `docker compose up -d --build`.
