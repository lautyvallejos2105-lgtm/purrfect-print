# Migración del backend a Oracle Always Free (ARM)

Objetivo: backend 24/7 gratis, con HTTPS mediante un subdominio DuckDNS.

## Lo que necesito de tu parte

1. **Oracle Cloud**: crear la cuenta Always Free y la VM ARM Ubuntu 24.04/22.04 (`aarch64`), con IP pública.
   - En la creación de la instancia, elegir **SSH key** y guardar la clave privada.
   - En la red de la VM, habilitar ingress **80** y **443** desde `0.0.0.0/0`.
2. **DuckDNS**: crear un subdominio, por ejemplo `purrfect-print.duckdns.org`, apuntando a la IP pública de la VM.
   - Copiar el **token** que muestra DuckDNS.
3. Un email para Let's Encrypt.

## Ejecución dentro de la VM

Conectarse por SSH:

```bash
ssh -i clave.pem ubuntu@IP_PUBLICA
```

Luego, dentro de la VM:

```bash
export DUCK_DOMAIN="purrfect-print.duckdns.org"
export DUCK_TOKEN=".token-de-duckdns"
export LE_EMAIL="tu@email.com"
export DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require"
export JWT_SECRET="secreto-largo"
bash <(curl -fsSL https://raw.githubusercontent.com/lautyvallejos2105-lgtm/purrfect-print/main/oracle/setup-vm.sh)
```

O, si ya clonaste el repo:

```bash
cd /opt/purrfect-print
bash oracle/setup-vm.sh
```

El script:

- instala Node 20, nginx, Certbot y el plugin DNS de DuckDNS;
- clona el repo en `/opt/purrfect-print`;
- instala dependencias del backend (`sharp` ya está en `dependencies`);
- escribe `backend/.env` con `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `DB_SSL`, `NODE_ENV`;
- crea el servicio systemd `purrfect-print-api`;
- configura nginx como reverse proxy;
- emite certificado Let's Encrypt por DNS-01;
- programa renovación automática;
- valida `https://TU_DOMINIO/api/health`.

## Después del script

Actualizar el frontend para que apunte al nuevo backend HTTPS:

- `frontend/src/config.js`: fallback a `https://TU_DOMINIO`.
- Hacer push: GitHub Actions republica GitHub Pages.

Verificar:

```bash
curl https://TU_DOMINIO/api/health
curl https://TU_DOMINIO/api/db-test
```

## Secretos

El token de DuckDNS y la connection string de Neon **no se commitean**. El script los recibe por variables de entorno y escribe `/etc/duckdns.ini` y `backend/.env` dentro de la VM con permisos `600`.
