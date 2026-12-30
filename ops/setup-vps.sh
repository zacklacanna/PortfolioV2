#!/bin/bash
# One-time VPS setup for the portfolio. Run as root from a folder holding the staged files:
#   portfolio.service  portfolio-deploy  zacklacanna.caddy  authorized_key_line  env  [analytics.zip]
# `env` and `analytics.zip` come from the Azure App Service (settings and /home/data/portfolio-analytics).
# Safe to re-run. See docs/vps.md.
set -euo pipefail
cd "$(dirname "$0")"
[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }

echo "== portfolio user and folders"
id portfolio >/dev/null 2>&1 ||
  useradd --system --user-group --home-dir /var/lib/portfolio --no-create-home --shell /usr/sbin/nologin portfolio
install -d -o portfolio -g portfolio -m 0700 /var/lib/portfolio
install -d -o deploy -g deploy -m 0755 /srv/portfolio /srv/portfolio/releases
install -d -o root -g portfolio -m 0750 /etc/portfolio
install -o root -g portfolio -m 0640 env /etc/portfolio/env

if [[ -f analytics.zip && ! -e /var/lib/portfolio/visitor-key ]]; then
  echo "== analytics history and DataProtection keys from Azure"
  python3 -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' analytics.zip /var/lib/portfolio
  chown -R portfolio:portfolio /var/lib/portfolio
  chmod -R u=rwX,go= /var/lib/portfolio
fi

echo "== deploy script, sudo rule and deploy key"
install -o root -g root -m 0755 portfolio-deploy /usr/local/bin/portfolio-deploy
rule=$(mktemp)
echo 'deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart portfolio' > "$rule"
visudo -cqf "$rule"
install -o root -g root -m 0440 "$rule" /etc/sudoers.d/portfolio-deploy
rm -f "$rule"
grep -qF portfolio-github-deploy /home/deploy/.ssh/authorized_keys ||
  cat authorized_key_line >> /home/deploy/.ssh/authorized_keys

echo "== systemd unit (starts with the first deploy)"
install -o root -g root -m 0644 portfolio.service /etc/systemd/system/portfolio.service
systemctl daemon-reload
systemctl enable portfolio

echo "== Caddy: per-site files"
install -d -o root -g root -m 0755 /etc/caddy/sites
grep -qxF 'import /etc/caddy/sites/*.caddy' /etc/caddy/Caddyfile ||
  printf '\n# Sites owned by other repos (the portfolio: PortfolioV2 ops/caddy/).\nimport /etc/caddy/sites/*.caddy\n' >> /etc/caddy/Caddyfile
if getent ahostsv4 portfolio-test.zacklacanna.dev | grep -q '^62\.83\.234\.194 '; then
  install -o root -g root -m 0644 zacklacanna.caddy /etc/caddy/sites/zacklacanna.caddy
  caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile
  systemctl reload caddy
else
  echo "portfolio-test.zacklacanna.dev doesn't point here yet; skipped the Caddy site. Re-run after adding the DNS record."
  caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile
  systemctl reload caddy
fi

echo "== done"
