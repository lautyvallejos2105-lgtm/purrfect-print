# Guía Fácil: ¿Qué es este Proyecto, sus Carpetas y la Base de Datos?

Este documento te explica de forma clara y sencilla, sin modismos raros ni tecnicismos innecesarios, qué hace tu proyecto **Tienda Purrfect Print** y por qué existen tantas carpetas y tablas.

---

## 💡 1. ¿Qué es este proyecto en palabras simples?

Es un sistema de **Tienda Virtual (E-Commerce)** completo. 
Tiene dos partes principales:

1. **La Tienda Pública (Cliente):** La parte que ven los compradores. Pueden mirar el catálogo de productos, agregar elementos al carrito de compras y realizar un pedido ingresando sus datos de envío.
2. **El Panel de Administración (Vendedor):** Una pantalla privada donde solo tú puedes ingresar con tu usuario y contraseña. Desde allí ves todos los pedidos realizados por los clientes, puedes cambiar el estado del envío (Pendiente, Enviado, Entregado) y agregar productos nuevos al stock.

---

## 📁 2. ¿Por qué hay tantas carpetas? (Estructura Explicada)

El proyecto se divide en dos grandes carpetas porque la web se construye en dos "mundos":

```
PurrfectPrint/
├── frontend/   -----> LO QUE SE VE (Pantallas, botones, imágenes, diseño)
└── backend/    -----> EL CEREBRO DETRÁS (Procesa compras, valida claves, habla con la Base de Datos)
```

### A. La carpeta `frontend/` (La interfaz visual)
Aquí vive todo lo que el cliente ve y toca en el navegador:
* **`src/pages/` (Las Páginas):**
  * `HomePage.jsx`: Es la portada de la tienda donde se muestra la grilla con todos los productos disponibles.
  * `CartPage.jsx`: Es la pantalla del carrito donde el cliente revisa lo que eligió y completa el formulario de entrega.
  * `LoginPage.jsx`: La pantalla de acceso para el administrador (pide usuario y clave).
  * `AdminDashboard.jsx`: El panel de control con estadísticas, resumen de ventas y tabla de pedidos.
* **`src/components/` (Componentes reutilizables):**
  * Son piezas de la pantalla que se repiten, como la barra superior (`Navbar.jsx`) o la tarjeta de cada producto (`ProductCard.jsx`).

### B. La carpeta `backend/` (La lógica del negocio)
Es el programa que corre de fondo en la computadora y responde a los clics del cliente:
* **`server.js`:** Es el archivo principal que enciende el servidor backend.
* **`config/db.js`:** Contiene los datos de conexión (usuario, clave, puerto) para conectarse a la Base de Datos.
* **`database/`:** Contiene los archivos `.sql` con las órdenes para crear la base de datos y cargar productos de prueba.
* **`controllers/` y `routes/`:** Son los "camiones de reparto" que reciben la información que envía la web (por ejemplo, cuando alguien compra o cuando inicias sesión) y la procesan.

---

## 🗄️ 3. ¿Por qué hay 4 tablas en la Base de Datos y qué hace cada una?

Imagina la Base de Datos de MySQL como un libro con **4 hojas de cálculo (tablas)** conectadas entre sí:

| Nombre de la Tabla | ¿Qué guarda esta tabla? | Ejemplo de uso |
| :--- | :--- | :--- |
| **`productos`** | El catálogo de artículos a la venta. | Guarda: Nombre ("Taladro 20V"), precio ($59.999), cuántos quedan en stock (20 unidades) y la URL de la foto. |
| **`pedidos`** | Los datos de cada compra efectuada. | Guarda: Nombre del cliente ("Juan Pérez"), su teléfono, dirección de entrega, el precio total y si está *Pendiente* o *Enviado*. |
| **`detalle_pedidos`** | Los ítems específicos de cada compra. | Un pedido puede tener varios productos. Esta tabla anota: "En el Pedido #1, Juan llevó 2 Taladros y 1 Casco". |
| **`administradores`** | Las cuentas autorizadas para manejar la tienda. | Guarda el usuario `admin` y su contraseña encriptada (con máxima seguridad). |

---

## 🔄 4. ¿Cómo funciona todo junto cuando alguien realiza una compra?

Veámoslo paso a paso:

1. **El Cliente elige:** Entra a la página web (`frontend`), selecciona un Taladro y toca "Agregar al Carrito".
2. **El Cliente paga/confirma:** Va al Carrito, escribe sus datos de envío y presiona "Confirmar Pedido".
3. **El Frontend envía el mensaje:** Le manda todos los datos al `backend`.
4. **El Backend trabaja con la Base de Datos:**
   * Abre la tabla `pedidos` y anota a Juan Pérez.
   * Abre la tabla `detalle_pedidos` y anota que compró un Taladro.
   * Abre la tabla `productos` y **resta 1 automáticamente al stock** de Taladros.
5. **El Administrador gestiona:** Tú entras a tu Panel de Administración (`AdminDashboard`), ves el pedido de Juan Pérez en la lista, preparas el paquete y cambias el estado a "Enviado".

---

## ❓ Preguntas Frecuentes

* **¿Por qué uso MySQL y no pgAdmin 4?**
  * **MySQL** es el motor de base de datos que usa tu proyecto.
  * **pgAdmin 4** es un programa para manejar otro tipo de base de datos llamado PostgreSQL. Para ver tu base de datos MySQL de forma gráfica, la herramienta recomendada es **MySQL Workbench** o **DBeaver**.

* **¿Dónde encuentro este archivo si quiero volver a leerlo?**
  * Está guardado en la carpeta principal de tu proyecto como `EXPLICACION_PROYECTO.md`.
