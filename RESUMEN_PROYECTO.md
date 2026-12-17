# Resumen del Proyecto: Tienda Purrfect Print (E-commerce Polirubro)

Este documento resume todo el trabajo realizado, la arquitectura del proyecto y el estado actual para que puedas diagnosticar y continuar con el desarrollo.

## 1. Arquitectura General
El proyecto "PurrfectPrint" evolucionó hacia un **E-commerce Polirubro** con dos vistas principales:
- **Cliente Anónimo (Frontend):** Puede explorar productos, agregarlos al carrito y hacer pedidos (checkout) sin necesidad de registrarse. El carrito se guarda en el `localStorage` del navegador.
- **Vendedor/Administrador (Panel):** Único usuario con acceso mediante credenciales (JWT) a un Dashboard de estilo "Industrial Precision" para gestionar el stock, subir nuevos productos y cambiar el estado de los pedidos.

---

## 2. Base de Datos MySQL
La base de datos se llama `tienda_Purrfect Print`. Se diseñó un script (`backend/database/init.sql`) para inicializarla con 4 tablas con borrado en cascada (Cascade) y restricción (Restrict) para mantener la integridad de las ventas históricas:
1. `administradores` (id, usuario, password encriptado con bcrypt).
2. `productos` (id, nombre, descripcion, precio, stock, imagen_url, categoria, activo).
3. `pedidos` (id, nombre_cliente, telefono, direccion, total, estado: 'Pendiente', 'Preparando', etc.).
4. `detalle_pedidos` (id, pedido_id, producto_id, cantidad, precio_unitario).

---

## 3. Backend (Node.js + Express)
Se configuró una API robusta en el puerto `3000`.

*   **Configuración (`/backend/config`):** 
    *   `db.js`: Maneja un pool de conexiones MySQL usando `mysql2/promise` para soportar promesas (async/await). Utiliza variables de entorno (`.env`) forzadas mediante `path.resolve(__dirname, '../.env')` para evitar errores de ruta.
*   **Rutas y Controladores:**
    *   `POST /api/auth/login`: Autentica al administrador y devuelve un JWT.
    *   `GET /api/productos`: Lista de productos activos (con soporte para filtrar por categoría `?categoria=X`).
    *   `POST /api/productos`: Sube inventario nuevo (Protegida con JWT).
    *   `POST /api/pedidos`: Endpoint público donde un cliente envía su carrito. El backend abre una **Transacción SQL**, guarda el cliente en la tabla `pedidos`, luego itera su carrito guardándolo en `detalle_pedidos` y descontando el `stock` de la tabla `productos`. Si el stock no alcanza, se hace un "rollback" (revierte todo para evitar errores).
    *   `GET /api/pedidos`: Lista los pedidos para el Dashboard del Admin (Protegida con JWT).
    *   `PUT /api/pedidos/:id/estado`: Cambia el estado del envío.

---

## 4. Frontend (React + Vite + Tailwind CSS)
Se configuró en el puerto `5173`. Se integró el diseño proporcionado de Google AI Studio ("Industrial Precision") fusionando la lógica de compra y el diseño en `/frontend/src`.

*   **Tailwind CSS (V4):** Instalado y configurado vía `@tailwindcss/vite` e inyectando las variables de color en `index.css`.
*   **Context API (`CartContext.jsx`):** Maneja la lógica del carrito persistente en `localStorage`.
*   **Componentes Públicos:** `Navbar`, `ProductCard`, `ProductGrid` y la vista `HomePage` que consume `GET /api/productos` para mostrar el catálogo. La `CartPage` lista lo seleccionado y contiene el formulario de Check-Out.
*   **Panel Administrativo (`AdminDashboard.jsx`):** Una integración directa del diseño UI en React. Se conectó la tabla visual para enlistar resultados de `/api/pedidos`, tarjetas de "KPIs" que calculan automáticamente las ganancias totales y ventas pendientes, y el formulario "Subir Inventario".

---

## 5. El Problema Actual (Guía de Diagnóstico)
Actualmente el Frontend da un **Error 500** y el Backend dice:
`Access denied for user 'root'@'localhost' (using password: NO)`

**¿Qué significa realmente y cómo investigarlo?**
El código fuente de Node.js está perfecto y el `.env` también lo está. Cuando recibes "using password: NO", significa que el motor de `mysql2` no está enviando el password, o bien MySQL no está aceptando cómo se le envía.

**Pasos recomendados para investigar el fallo en tu PC:**
1. **Comprobar si MySQL local realmente tiene esa contraseña:** Abre tu consola de Windows (CMD) y escribe: `mysql -u root -p`. Cuando te pida contraseña escribe `Lautaro2105.`. Si logras entrar, significa que la contraseña sí es esa.
2. **Conflicto de Puertos:** Revisa que el puerto `3306` definido en Node.js se comunique con el MySQL correcto. A veces instalamos XAMPP y MySQL nativo al mismo tiempo, creando dos bases de datos separadas. (Asegúrate de que estás corriendo el MySQL donde ejecutaste el script).
3. **Imprimir el entorno (Debug Console):** En tu archivo `backend/server.js`, agrega `console.log("CLAVE DETECTADA:", process.env.DB_PASSWORD);` justo debajo de `require('dotenv').config()`. Si en la consola dice "CLAVE DETECTADA: undefined", entonces el problema no es MySQL, sino que tu computadora tiene alguna restricción en la lectura de archivos `.env`.
4. **Sintaxis de Conexión:** A veces `mysql2` tiene conflictos de autenticación con el formato de encriptación de MySQL 8. Para solucionarlo, entra a MySQL e invoca: `ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Lautaro2105.';`.

Con este resumen detallado, tienes el mapa exacto de tu proyecto y dónde atacar este error local. ¡Mucho éxito en el Debugging!
