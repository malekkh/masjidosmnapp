# Deploying to the OVH VPS

One server runs everything with Docker Compose: PostgreSQL, the Next.js app, and Caddy
(which handles HTTPS). Expect about 2 hours for the first setup.

Before you start you need:

- An OVH VPS (VPS-1 is enough) with **Ubuntu 24.04**, and its IP address.
- A domain, with its DNS on Cloudflare (free plan).
- The app's GitHub repository.

---

## 1. Secure the server (one time)

From your PC, log in with the password OVH emailed you:

```bash
ssh ubuntu@YOUR_SERVER_IP
```

Then, on the server:

```bash
# Updates, plus automatic security updates from now on
sudo apt update && sudo apt upgrade -y
sudo apt install -y unattended-upgrades fail2ban ufw git rclone
sudo dpkg-reconfigure -plow unattended-upgrades      # answer "Yes"

# A user for the app
sudo adduser deploy
sudo usermod -aG sudo deploy

# Firewall: only SSH and web traffic
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw allow 443/udp
sudo ufw enable

# 2 GB swap so `next build` doesn't run out of memory on a 4 GB server
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

**SSH keys instead of passwords.** On your PC run `ssh-keygen -t ed25519` (if you don't
have a key yet), then `ssh-copy-id deploy@YOUR_SERVER_IP`. Check that `ssh deploy@YOUR_SERVER_IP`
works _without_ a password, and only then turn passwords off on the server:

```bash
sudo sed -i 's/^#\?PasswordAuthentication .*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart ssh
```

**Docker:**

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker deploy
```

Log out and back in as `deploy` so the Docker group applies.

## 2. Point the domain at the server

In Cloudflare → DNS, add an `A` record: name `@` (or a subdomain such as `new` while testing),
value `YOUR_SERVER_IP`, proxy **on** (orange cloud).
Then go to Cloudflare → SSL/TLS and set the mode to **Full (strict)**.

## 3. Start the app

```bash
ssh deploy@YOUR_SERVER_IP
git clone https://github.com/YOUR_ACCOUNT/masjidosmnapp.git
cd masjidosmnapp

cat > .env <<EOF
DOMAIN=masjid.example.com
POSTGRES_PASSWORD=$(openssl rand -base64 32 | tr -d '/+=')
EOF
chmod 600 .env

docker compose up -d --build
docker compose logs -f app      # expect "applied 0001_init.sql", then "Ready"; Ctrl+C to leave
```

Open `https://YOUR_DOMAIN`. The pages load, but they are empty until you import the data.

## 4. Import the data from Supabase

Get the connection string from Supabase → Project Settings → Database → **Session pooler**
(port **5432**, not 6543). Then run the import on the server:

```bash
docker compose run --rm \
  -e SOURCE_DATABASE_URL='postgres://postgres.XXXX:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres' \
  app node scripts/import-from-supabase.mjs
```

The script prints how many rows it copied. Accounts keep their passwords, so everyone,
including the admin, signs in as before.

Before switching over, test: sign in to the dashboard, and add an announcement
and a weekly lesson.

## 5. Switch over

1. Tell admins not to change anything for about 15 minutes.
2. Re-run the import from step 4 with `--replace` added at the end
   (`... app node scripts/import-from-supabase.mjs --replace`).
   It replaces the test data with the latest from Supabase.
3. If you tested on a subdomain, point the main domain's DNS record at the server.
4. Keep Vercel and Supabase for one more week as a fallback, then cancel them.

## 6. Backups (do this before going live)

Nightly backups to the server's disk:

```bash
crontab -e
# add this line:
15 3 * * * cd /home/deploy/masjidosmnapp && ./scripts/backup.sh >> backups/backup.log 2>&1
```

**Off-server copy (strongly recommended):** create a Backblaze B2 account and a private bucket,
then an application key for it. Run `rclone config`, create a remote named exactly `offsite` of
type `b2`, and paste in the key. From then on, `backup.sh` uploads every dump to B2 as well.

Run `./scripts/backup.sh` once by hand and check that it prints `uploaded to offsite`.

**Restoring a backup:**

```bash
docker compose exec -T db pg_restore -U masjid -d masjid --clean --if-exists < backups/masjid_YYYY-MM-DD_HHMM.dump
```

## 7. Uptime alert

Create a free monitor at uptimerobot.com for `https://YOUR_DOMAIN`, with email alerts.

---

## Deploying a new version

```bash
cd ~/masjidosmnapp && git pull && docker compose up -d --build app
```

The app container applies any new files in `db/migrations/` before it starts.

## Monthly checklist (about 15 minutes)

- [ ] `sudo apt update && sudo apt upgrade -y`, then `sudo reboot` if it says a restart is required
- [ ] `docker compose pull db caddy && docker compose up -d` (Postgres 17 and Caddy 2 patch updates)
- [ ] `df -h /` shows the disk under 80% full (if not: `docker system prune -f`)
- [ ] `tail backups/backup.log` shows a backup from last night that was uploaded to offsite
- [ ] Every 3 months: restore the latest backup into a scratch database to prove it works:
      `docker compose exec db createdb -U masjid restore_test`, then
      `docker compose exec -T db pg_restore -U masjid -d restore_test < backups/<latest>.dump`, then
      `docker compose exec db dropdb -U masjid restore_test`

## When something breaks

| Symptom             | First thing to try                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| Site down           | `docker compose ps` and `docker compose logs --tail 100 app`, then `docker compose restart app` |
| HTTPS error         | `docker compose logs caddy`, and check that Cloudflare SSL mode is Full (strict)                |
| Server unreachable  | Reboot it from the OVH control panel                                                            |
| Data lost or broken | Restore the latest backup (step 6)                                                              |
