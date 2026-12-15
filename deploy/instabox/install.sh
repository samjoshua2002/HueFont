#!/usr/bin/env bash
# One-time setup of the HueFont API on an instabox sandbox.
# Run from this folder on the sandbox:  bash install.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE=/data/workspace/huefont-api.env

sudo install -m 0755 "$here/huefont-deploy.sh" /usr/local/bin/huefont-deploy.sh
sudo install -m 0644 "$here/huefont-deploy.service" "$here/huefont-deploy.timer" /etc/systemd/system/

if [ ! -f "$ENV_FILE" ]; then
  cat >"$ENV_FILE" <<'EOF'
ALLOWED_ORIGINS=https://huefont.vercel.app,https://huefont-*.vercel.app,https://huefont.com,https://www.huefont.com,http://localhost:3000
MAX_CONCURRENT_SCANS=2
SCAN_TIMEOUT_MS=45000
EOF
  chmod 600 "$ENV_FILE"
fi

sudo systemctl enable --now docker.service
sudo systemctl daemon-reload
# First deploy in the foreground so build errors show here.
/usr/local/bin/huefont-deploy.sh --force
sudo systemctl enable --now huefont-deploy.timer

instabox-port publish 8787 --name "HueFont API" --public
echo "Done. Logs: journalctl -u huefont-deploy -f   Container: docker logs -f huefont-api"
