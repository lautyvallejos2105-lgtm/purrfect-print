# Despliegue Purrfect Print (24/7 en la web)

Esta guía deja la web publicada con un link, sin que la otra persona tenga que instalar nada ni importar el SQL manualmente.

## Arquitectura recomendada (gratis)
- **Frontend (React/Vite)**: Netlify (24/7)
- **Backend (Node/Express)**: Render (web service)
- **Base de datos (PostgreSQL)**: Neon (Postgres administrado)

> Nota sobre "24/7": Netlify y la base de datos quedan disponibles siempre. El plan gratuito de Render puede "dormir" el backend tras unos minutos sin uso (tarda ~30-50s en despertar la primera vez). Para que el backend también quede 24/7 sin dormir, usá un plan pago de Render o un servicio como Koyeb (plan free con instancia chica) y mantené el mismo backend.

---

## 1) Subir el proyecto a GitHub
1. Creá un repo en GitHub (por ejemplo `purrfect-print`).
2. Subí la carpeta del proyecto `PurrfectPrint` (la que contiene `backend/` y `frontend/`).
   - **No subas** `backend/.env` ni `backend/uploads` (ya están en `.gitignore`).

## 2) Crear la base de datos en Neon (sin instalar SQL localmente)
1. Entrá a https://neon.tech y creá un proyecto Postgres.
2. Copiá la **Connection string** (DATABASE_URL), se ve así:
   `postgresql://USER:PASSWORD@HOST/DB?sslmode=require`

### Cargar el esquema y datos
Tenés dos opciones:

**Opción A (recomendada, fácil):** usar el esquema del proyecto
- Cuando el backend se despliegue, podés crear las tablas ejecutando localmente una sola vez (o desde Render Shell):
  ```bash
  cd backend
  npm install
  # en .env poné la DATABASE_URL/credenciales de Neon
  node setup-db.js
  node create-admin.js
  ```
  Esto crea las tablas y el usuario admin. (Los productos de ejemplo del `.sql` no se importan por esta vía; si querés los datos exactos del dump, usá la opción B).

**Opción B (importar el dump exacto `purrfect_print}.sql`):**
- Ese archivo es un dump de PostgreSQL (formato custom). Se importa con `pg_restore` apuntando a la DB de Neon:
  ```bash
  pg_restore --no-owner --no-privileges -d "TU_DATABASE_URL_DE_NEON" "purrfect_print}.sql"
  ```
  Podés correrlo desde cualquier PC que tenga PostgreSQL instalado, o desde una máquina temporal. Solo hace falta hacerlo **una vez**.

## 3) Desplegar el backend en Render
1. Entrá a https://render.com > New > **Web Service**.
2. Conectá tu repo de GitHub.
3. Configuración:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Variables de entorno (Environment):
   - `DATABASE_URL` = (la connection string de Neon)
   - `JWT_SECRET` = una clave larga y secreta
   - `FRONTEND_URL` = la URL de Netlify (la ponés después del paso 4, ej. `https://tu-sitio.netlify.app`)
   - `DB_SSL` = `true`
   - `NODE_ENV` = `production`
5. Deploy. Al finalizar te da una URL tipo `https://purrfectprint-api.onrender.com`.
6. Verificá: abrí `https://TU-BACKEND.onrender.com/api/health` (debe responder ok).

> El proyecto ya incluye `render.yaml` por si preferís Blueprint deploy.

## 4) Desplegar el frontend en Netlify
1. Entrá a https://netlify.com > Add new site > Import from Git.
2. Elegí el repo.
3. Netlify detecta `netlify.toml` (ya incluido). Si te lo pide:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist`
4. Variable de entorno en Netlify (Site settings > Environment variables):
   - `VITE_API_BASE_URL` = `https://TU-BACKEND.onrender.com` (la URL de Render, sin barra final)
5. Deploy. Te queda un link tipo `https://purrfect-print.netlify.app`.

## 5) Ajuste final de CORS
- Volvé a Render y asegurate de que `FRONTEND_URL` sea exactamente la URL de Netlify.
- Redeploy del backend si cambiaste la variable.

## 6) Compartir
Pasale a la otra persona **solo el link de Netlify**. No necesita instalar nada, ni SQL, ni Node.

---

## Credenciales admin (panel)
- El panel admin del proyecto es: `/#/acceso-privado-purrfect` (según la config del frontend).
- Usuario/clave: los que se creen con `node create-admin.js` (por defecto en el script: `Orianaadmin` / `lautaro21`). **Cámbialos** antes de compartir.

## Notas importantes
- **Imágenes/subidas (`backend/uploads`)**: en Render el disco local es efímero (se pierden al redeploy). Para producción real conviene mover uploads a un storage externo (Cloudinary/S3/Supabase Storage). Para una demo funciona.
- **Seguridad**: cambiá `JWT_SECRET`, cambiá la clave del admin y no publiques el `.env`.
- **Puerto**: el backend usa `process.env.PORT` (Render lo asigna automáticamente).
