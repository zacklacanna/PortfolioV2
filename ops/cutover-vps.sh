#!/bin/bash
# One-time cutover of zacklacanna.dev from Azure to this VPS (docs/vps.md, step 6). Run as root right after the
# GoDaddy change: it refreshes the analytics from analytics.zip, waits until DNS points here, then serves the names.
set -euo pipefail
cd "$(dirname "$0")"
ip=62.83.234.194
names=(www.zacklacanna.dev v1.zacklacanna.dev resume.zacklacanna.dev)  # the apex redirect gets its certificate once its A record follows

if [[ -f analytics.zip ]]; then
  echo "== refreshing analytics from Azure"
  systemctl stop portfolio
  python3 -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' analytics.zip /var/lib/portfolio
  chown -R portfolio:portfolio /var/lib/portfolio
  systemctl start portfolio
  rm -f analytics.zip
fi

echo "== waiting for DNS (asks GoDaddy's name server directly)"
for name in "${names[@]}"; do
  until [[ $(dig +short "$name" A @ns07.domaincontrol.com | tail -n1) == "$ip" ]]; do
    echo "   $name does not point at $ip yet; checking again in 15 s"
    sleep 15
  done
  echo "   $name -> $ip"
done

echo "== Caddy: serving www, v1, resume and the apex"
install -m 0644 zacklacanna.caddy /etc/caddy/sites/zacklacanna.caddy
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl reload caddy
echo "== done"
