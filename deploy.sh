#!/usr/bin/env bash
# Pimple Clinic server setup / update.
# Usage: curl -sL https://raw.githubusercontent.com/inondayan2003-cell/pimple-clinic/main/deploy.sh | bash
set -e
export DEBIAN_FRONTEND=noninteractive

REPO_URL="https://github.com/inondayan2003-cell/pimple-clinic.git"
APP_DIR="/var/www/pimple-clinic"
SITE="/etc/nginx/sites-available/pimple-clinic"
ME="$(id -un)"

# Was nginx here before us?
NGINX_WAS_INSTALLED=0
if command -v nginx >/dev/null 2>&1; then NGINX_WAS_INSTALLED=1; fi

echo ">> Installing git, nginx, curl..."
sudo apt-get update -y -qq
sudo apt-get install -y -qq git nginx curl </dev/null

# Pick port: reuse existing config, else first free port from 8080
PORT=""
if [ -f "$SITE" ]; then
  PORT="$(grep -oE 'listen[[:space:]]+[0-9]+' "$SITE" | head -n1 | grep -oE '[0-9]+' || true)"
fi
if [ -z "$PORT" ]; then
  for p in $(seq 8080 8200); do
    if ! sudo ss -ltn | awk '{print $4}' | grep -qE "[:.]${p}\$"; then PORT="$p"; break; fi
  done
fi
if [ -z "$PORT" ]; then echo "No free port found between 8080 and 8200"; exit 1; fi
echo ">> Using port $PORT"

# Get or update the code
if [ -d "$APP_DIR/.git" ]; then
  echo ">> Updating code..."
  git -C "$APP_DIR" pull --ff-only
else
  echo ">> Downloading code..."
  sudo mkdir -p "$APP_DIR"
  sudo chown "$ME": "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
fi

# nginx site
sudo tee "$SITE" >/dev/null <<EOF
server {
  listen $PORT;
  server_name _;
  root $APP_DIR/dist;
  index index.html;
  location / { try_files \$uri \$uri/ /index.html; }
}
EOF
sudo ln -sf "$SITE" /etc/nginx/sites-enabled/pimple-clinic
if [ "$NGINX_WAS_INSTALLED" = "0" ]; then
  sudo rm -f /etc/nginx/sites-enabled/default
fi
sudo nginx -t
sudo systemctl reload nginx 2>/dev/null || sudo systemctl restart nginx

# Firewall on the machine itself
if ! sudo iptables -C INPUT -p tcp --dport "$PORT" -j ACCEPT 2>/dev/null; then
  sudo iptables -I INPUT -p tcp --dport "$PORT" -j ACCEPT
fi
if command -v netfilter-persistent >/dev/null 2>&1; then
  sudo netfilter-persistent save >/dev/null 2>&1 || true
fi

IP="$(curl -s --max-time 5 ifconfig.me || true)"
[ -z "$IP" ] && IP="<server-ip>"
echo
echo "GAME READY: http://$IP:$PORT"
echo "Reminder: open TCP port $PORT in the Oracle Cloud Security List (VCN > Security Lists > Ingress Rules)."
echo "To update later, run the same curl command again."
