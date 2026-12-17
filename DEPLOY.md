# Despliegue Purrfect Print (web pública)

## Links finales

- **Tienda (para compartir):** https://lautyvallejos2105-lgtm.github.io/purrfect-print/
- **API backend:** https://purrfect-print-api.onrender.com
- **Healthcheck:** https://purrfect-print-api.onrender.com/api/health
- **Panel admin:** https://lautyvallejos2105-lgtm.github.io/purrfect-print/#/acceso-privado-purrfect
- **Repositorio:** https://github.com/lautyvallejos2105-lgtm/purrfect-print

La otra persona solo abre el link de la tienda: no descarga nada, no importa SQL y no arma hiperlinks.

## Arquitectura usada

- **Frontend:** GitHub Pages (GitHub Actions, workflow `.github/workflows/deploy.yml`).
- **Backend:** Render Web Service (`backend/`, plan gratuito).
- **Base de datos:** Neon PostgreSQL.

> El plan gratuito de Render apaga la instancia después de 15 minutos sin tráfico (la primera visita puede tardar ~1 min en despertar). Para evitarlo se creó un monitor **UptimeRobot gratis** que hace HEAD a `/api/health?keepalive=1` cada 5 minutos (monitor ID `805073864`, nombre `Purrfect Print API - keep alive`). El parámetro evita respuestas 502 cacheadas por el edge. El frontend en GitHub Pages y la base Neon quedan disponibles siempre. Para 24/7 estricto sin depender de pings externos hace falta un plan pago de Render.

## Configuración ya aplicada

### Backend en Render
- Repo: `lautyvallejos2105-lgtm/purrfect-print`, rama `main`, Root Directory `backend`.
- Build: `npm install`
- Start: `npm start`
- Variables de entorno:
  - `DATABASE_URL` = connection string de Neon
  - `DB_SSL` = `true`
  - `JWT_SECRET` = secreto large configurado en Render
  - `FRONTEND_URL` = `https://lautyvallejos2105-lgtm.github.io/purrfect-print/`
  - `NODE_ENV` = `production`

`server.js` normaliza `FRONTEND_URL` a su **origen** para CORS, así que puede incluir la ruta `/purrfect-print/` sin romper las peticiones.

### Base de datos Neon
Ejecutados una vez (idempotentes):

```bash
cd backend
node setup-db.js        # crea tablas
node seed-hosted-db.js  # categorías, subcategorías, productos, promos y "Quiénes Somos"
node create-admin.js    # crea/actualiza el usuario admin
```

### Frontend en GitHub Pages
- `vite.config.js` usa `base: '/purrfect-print/'`.
- `App.jsx` usa `HashRouter` para que las rutas funcionen con recargas en Pages.
- `src/config.js` apunta por defecto a `https://purrfect-print-api.onrender.com`.
- Los assets del `public/` se referencian con `import.meta.env.BASE_URL`.
- GitHub Pages configurado con fuente **GitHub Actions**.
- UptimeRobot hace ping cada 5 min para que Render no duerma (el cron de GitHub Actions no llegó a dispararse, por eso se usa el monitor externo).

## Credenciales del panel admin

- Usuario: `Orianaadmin`
- Contraseña: `lautaro21`

Cambiar antes de dar acceso al panel a terceros. El JWT se firma con `JWT_SECRET` de Render.

## Verificación

```bash
curl https://purrfect-print-api.onrender.com/api/health
curl https://purrfect-print-api.onrender.com/api/db-test
```

Ambos deben responder `status: ok`.

## Notas

- No subir `backend/.env` (está en `.gitignore`).
- Las imágenes subidas desde el panel se guardan en `backend/uploads`, que en Render es efímero: se pierden al redeploy. Para producción real conviene moverlas a Cloudinary/S3/Supabase Storage.
- Si se cambia la URL del backend, actualizar `VITE_API_BASE_URL` (o el fallback en `src/config.js`) y hacer push: GitHub Actions republica el frontend automáticamente.
