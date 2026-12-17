#!/usr/bin/env bash
# Configura una VM Ubuntu ARM de Oracle Always Free para el backend de Purrfect Print.
# Ejecutar DENTRO de la VM, como usuario ubuntu con sudo.
#
# Variables requeridas (no guardar token en el repo):
#   DUCK_DOMAIN=purrfect-print.duckdns.org
#   DUCK_TOKEN=xxxx-xxxx-xxxx
#   LE_EMAIL=tu@email.com
#   DATABASE_URL=postgresql://...
#   JWT_SECRET=secreto-largo
set -euo pipefail

: "${DUCK_DOMAIN:?Falta DUCK_DOMAIN}"
: "${DUCK_TOKEN:?Falta DUCK_TOKEN}"
: "${LE_EMAIL:?Falta LE_EMAIL}"
: "${DATABASE_URL:?Falta DATABASE_URL}"
: "${JWT_SECRET:?Falta JWT_SECRET}"

REPO_URL="https://github.com/lautyvallejos2105-lgtm/purrfect-print.git"
APP_DIR="/opt/purrfect-print"
FRONTEND_URL="https://lautyvallejos2105-lgtm.github.io/purrfect-print/"
PORT="3001"

echo "==> Instalando paquetes base"
sudo apt-get update -y
sudo apt-get upgrade -y
sudo apt-get install -y git curl nginx python3 python3-pip ca-certificates

echo "==> Instalando Node 20"
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "==> Instalando Certbot + plugin DuckDNS"
sudo python3 -m pip install --break-system-packages --upgrade certbot certbot-dns-duckdns
CERTBOT_BIN="$(command -v certbot)"

echo "==> Descargando el proyecto"
sudo mkdir -p /opt
if [ ! -d "$APP_DIR/.git" ]; then
  sudo git clone "$REPO_URL" "$APP_DIR"
else
  sudo -u ubuntu git -C "$APP_DIR" pull --ff-only
fi
sudo chown -R ubuntu:ubuntu "$APP_DIR"

echo "==> Instalando dependencias del backend"
cd "$APP_DIR/backend"
npm install --omit=dev

echo "==> Escribiendo .env del backend"
sudo tee "$APP_DIR/backend/.env" >/dev/null <<EOF
DATABASE_URL=$DATABASE_URL
DB_SSL=true
JWT_SECRET=$JWT_SECRET
FRONTEND_URL=$FRONTEND_URL
NODE_ENV=production
PORT=$PORT
EOF
sudo chmod 600 "$APP_DIR/backend/.env"

echo "==> Creando servicio systemd"
sudo tee /etc/systemd/system/purrfect-print-api.service >/dev/null <<EOF
[Unit]
Description=Purrfect Print API
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=$APP_DIR/backend
EnvironmentFile=$APP_DIR/backend/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now purrfect-print-api

echo "==> Credenciales DuckDNS para Certbot"
sudo tee /etc/duckdns.ini >/dev/null <<EOF
dns_duckdns_token = $DUCK_TOKEN
EOF
sudo chmod 600 /etc/duckdns.ini

echo "==> Nginx temporal por HTTP (paravalidar DNS)"
sudo tee /etc/nginx/sites-available/purrfect-print >/dev/null <<EOF
server {
    listen 80;
    server_name $DUCK_DOMAIN;
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
sudo ln -sf /etc/nginx/sites-available/purrfect-print /etc/nginx/sites-enabled/purrfect-print
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo "==> Solicitando certificado Let's Encrypt"
sudo "$CERTBOT_BIN" certonly \
  --non-interactive --agree-tos --email "$LE_EMAIL" \
  --dns-duckdns --dns-duckdns-credentials /etc/duckdns.ini \
  --cert-name "$DUCK_DOMAIN" -d "$DUCK_DOMAIN"

echo "==> Nginx con HTTPS"
sudo tee /etc/nginx/sites-available/purrfect-print >/dev/null <<EOF
server {
    listen 80;
    server_name $DUCK_DOMAIN;
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name $DUCK_DOMAIN;

    ssl_certificate /etc/letsencrypt/live/$DUCK_DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DUCK_DOMAIN/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
sudo nginx -t
sudo systemctl reload nginx

echo "==> Renovación automática del certificado"
sudo tee /etc/cron.d/purrfect-certbot >/dev/null <<EOF
0 3 * * * root $CERTBOT_BIN renew --quiet --deploy-hook "systemctl reload nginx"
EOF
sudo chmod 644 /etc/cron.d/purrfect-certbot

echo "==> Verificación"
systemctl is-active purrfect-print-api
curl -fsS "https://$DUCK_DOMAIN/api/health"
echo
echo "Listo. Backend en https://$DUCK_DOMAIN"
