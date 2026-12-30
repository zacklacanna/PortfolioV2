# Running on the netcup VPS

The portfolio (`www`, `v1` and `resume.zacklacanna.dev`) is moving off Azure App Service onto the netcup VPS that
already runs Greg's Garden Club and the BetterMC server. The server itself is documented in the
gregs-garden-club repo (`docs/vps.md`). This file covers only the portfolio.

## Status

| Step | Status |
|---|---|
| 1. Code: forwarded headers, `/healthz`, VPS release in CI, `ops/` files | This PR |
| 2. GitHub environment `vps` with secrets | Done (2026-12-30) |
| 3. DNS `portfolio-test` → VPS (Zack, GoDaddy) | Done (2026-12-30) |
| 4. Server setup (`sudo bash ~/portfolio-setup/setup-vps.sh`) | Done (2026-12-30) |
| 5. First deploy and checks on `portfolio-test.zacklacanna.dev` | Done; CI deploys on every push to `main` |
| 6. Cutover: DNS for www, v1, resume and the apex | Done (2026-12-30); apex A record still to fix |
| 7. After 14 quiet days: remove the Azure job, delete the App Service | Not started |

## How it runs

| | |
|---|---|
| Process | `portfolio.service` (`ops/systemd/`), user `portfolio`, `MemoryMax=512M`, Kestrel on `127.0.0.1:5022` |
| Build | self-contained `linux-x64` publish, so the VPS has no .NET runtime. Runtime fixes arrive with each deploy |
| Releases | `/srv/portfolio/releases/<sha>`, `current` → live release, 5 kept, owned by `deploy` |
| Data | `/var/lib/portfolio` (`Analytics:DataPath`): analytics JSONL, `visitor-key`, DataProtection `keys/` |
| Settings | `/etc/portfolio/env` (root:portfolio 0640): `ASPNETCORE_ENVIRONMENT`, `ASPNETCORE_URLS`, `Analytics__DataPath`, `Admin__Username`, `Admin__Password` |
| Proxy | Caddy. `/etc/caddy/Caddyfile` imports `/etc/caddy/sites/*.caddy`; this repo's file is `ops/caddy/zacklacanna.caddy` |
| Health | `GET /healthz` → `{"ok":true,"revision":"<sha>"}`. The revision comes from `release-sha.txt` next to the app |

Behind Caddy, `UseForwardedHeaders` (loopback proxies only) gives the app the visitor's address and the HTTPS scheme.
That keeps the analytics rate limit per visitor. On Azure the proxy isn't loopback, so nothing changes there.

**Deploys.** The `build` job also publishes `portfolio-vps.tar.gz`. On `main`, `deploy-vps` pipes it over SSH to
`deploy@62.83.234.194` with a key that can only run `/usr/local/bin/portfolio-deploy` (`ops/deploy/`). The script
unpacks the release, switches `current`, restarts the service and waits up to 60 s for `/healthz` to show the new
revision. If it doesn't, the script switches back and fails the job. The Azure job runs unchanged next to it until step 7.

**GitHub environment `vps`** (deployments only from `main`): secrets `VPS_SSH_KEY` (private half of the
`portfolio-github-deploy` key, kept only there), `VPS_HOST`, `VPS_KNOWN_HOSTS` (ed25519 host key
`SHA256:0I2WNTO6hJBF/uFsSHLxmo/CMb4KY3YSgsXHRLNg5C4`); variable `VPS_HEALTH_URL`
(`https://portfolio-test.zacklacanna.dev/healthz` until cutover, then `https://www.zacklacanna.dev/healthz`).

Manual deploy from a checkout:

```sh
npm --prefix modern ci && npm --prefix modern run stage
dotnet publish ZackV2.csproj -c Release -r linux-x64 --self-contained true -o vps-app
git rev-parse HEAD > vps-app/release-sha.txt
tar -czf - -C vps-app . | ssh -i <portfolio deploy key> deploy@62.83.234.194
```

## Server setup (step 4)

`ops/setup-vps.sh` does everything as root and is safe to re-run. It creates the `portfolio` user and folders,
installs the env file, unpacks the Azure analytics data (only if `/var/lib/portfolio` has none yet), installs the
deploy script, the sudo rule `deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart portfolio`, the deploy key's
`authorized_keys` line and the unit, adds the Caddy `import`, and installs the Caddy site once
`portfolio-test` resolves to the VPS. The staged inputs live in `~zack/portfolio-setup/` (mode 0700). The env and
analytics were copied there straight from Azure (App Service settings and Kudu `/home/data/portfolio-analytics`) and
never printed.

## Cutover (step 6)

1. A day ahead, lower the TTL on `www`, `v1` and `resume` to 600 s in GoDaddy.
2. Refresh the analytics data so nothing recorded since setup is lost: download Kudu
   `api/zip/data/portfolio-analytics/` again, stop `portfolio`, unzip over `/var/lib/portfolio` (the JSONL files only
   grow), fix ownership, start it.
3. In GoDaddy: delete the `www`, `v1` and `resume` CNAMEs and add A records `62.83.234.194` for each. Turn off
   forwarding on the apex and set its A record (`@`) to `62.83.234.194`.
4. Once `dig +short www.zacklacanna.dev` returns the VPS, install `ops/caddy/zacklacanna.caddy` (which now serves all
   the names) to `/etc/caddy/sites/`, `caddy validate`, `systemctl reload caddy`. Caddy gets the certificates in seconds.

`ops/cutover-vps.sh` does steps 2 and 4 as root: it unpacks a freshly downloaded `analytics.zip` from the same folder,
waits until GoDaddy's name server returns the VPS for www, v1 and resume, then installs the Caddy file and reloads Caddy.
5. Set `VPS_HEALTH_URL` to `https://www.zacklacanna.dev/healthz`, then check
   `npm --prefix modern run check:host -- https://www.zacklacanna.dev`, the v1 site, the resume viewer and PDFs, the
   apex redirect, and admin sign-in.
