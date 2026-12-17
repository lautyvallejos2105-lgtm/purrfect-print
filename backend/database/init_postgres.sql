-- Script SQL de Inicialización para PostgreSQL / pgAdmin 4
-- Proyecto: Purrfect Print (Tienda Purrfect Print Design)

-- 1. Tabla de Administradores
CREATE TABLE IF NOT EXISTS administradores (
    id SERIAL PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Categorías
CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Subcategorías
CREATE TABLE IF NOT EXISTS subcategorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria_id INT NOT NULL REFERENCES categorias(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_subcategoria UNIQUE (nombre, categoria_id)
);

-- 4. Tabla de Productos
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen_url VARCHAR(255),
    categoria VARCHAR(100),
    subcategoria_id INT REFERENCES subcategorias(id) ON DELETE SET NULL,
    activo BOOLEAN DEFAULT TRUE,
    en_oferta BOOLEAN DEFAULT FALSE,
    porcentaje_descuento INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id SERIAL PRIMARY KEY,
    nombre_cliente VARCHAR(100) NOT NULL,
    telefono_cliente VARCHAR(20) NOT NULL,
    direccion_envio VARCHAR(255) NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Preparando', 'Enviado', 'Entregado')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabla de Detalles de Pedido
CREATE TABLE IF NOT EXISTS detalle_pedidos (
    id SERIAL PRIMARY KEY,
    pedido_id INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INT NOT NULL,
    precio_unitario NUMERIC(10, 2) NOT NULL
);

-- ========================================================
-- INSERCIÓN DE DATOS INICIALES (SEED DATA)
-- ========================================================

-- Administrador por defecto (usuario: admin / contraseña: Lautaro2105. o Lautaro2105)
INSERT INTO administradores (usuario, password) 
VALUES ('admin', '$2b$10$hwne79FTmqhbsUGrbXQ0WO/WrDWdUx5nB6p4RdoNENasyvRWraLBS')
ON CONFLICT (usuario) DO UPDATE SET password = EXCLUDED.password;

-- Categorías por defecto para Purrfect Print
INSERT INTO categorias (nombre) VALUES
('Escolar'),
('Papelería y Agendas'),
('Diseño y Personalizados'),
('Stickers y Etiquetas')
ON CONFLICT (nombre) DO NOTHING;

-- Subcategorías por defecto
INSERT INTO subcategorias (nombre, categoria_id) VALUES
('Etiquetas Escolares', (SELECT id FROM categorias WHERE nombre = 'Escolar')),
('Combos', (SELECT id FROM categorias WHERE nombre = 'Escolar')),
('Agendas y Cuadernos', (SELECT id FROM categorias WHERE nombre = 'Papelería y Agendas')),
('Cartelería y Eventos', (SELECT id FROM categorias WHERE nombre = 'Diseño y Personalizados')),
('Stickers Troquelados', (SELECT id FROM categorias WHERE nombre = 'Stickers y Etiquetas'))
ON CONFLICT (nombre, categoria_id) DO NOTHING;

-- Productos iniciales de Purrfect Print Design
INSERT INTO productos (nombre, descripcion, precio, stock, imagen_url, categoria, subcategoria_id, activo) VALUES
('12 Etiquetas Personalizadas', 'Pack de 12 etiquetas escolares vinílicas personalizadas con nombre, grado y personaje a elección. Resistentes al agua y lavavajillas.', 2500.00, 50, 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500', 'Escolar', (SELECT id FROM subcategorias WHERE nombre = 'Etiquetas Escolares' LIMIT 1), TRUE),
('Plancha de Stickers Kawaii', 'Plancha A5 de stickers autoadhesivos troquelados en papel fotográfico brillante de alta calidad. Diseños exclusivos Purrfect Print.', 3000.00, 100, 'https://images.unsplash.com/photo-1572375992501-4b0892d50c69?w=500', 'Stickers y Etiquetas', (SELECT id FROM subcategorias WHERE nombre = 'Stickers Troquelados' LIMIT 1), TRUE),
('Agenda 2026 Purrfect Cat', 'Agenda perpetua semanal con tapa dura laminada, elástico de cierre, sobre interno para papeles y hojas gruesas de 90g.', 12500.00, 30, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500', 'Papelería y Agendas', (SELECT id FROM subcategorias WHERE nombre = 'Agendas y Cuadernos' LIMIT 1), TRUE),
('Cuaderno A5 Anillado Personalizado', 'Cuaderno tapa dura personalizado con anillado metálico doble O, 80 hojas rayadas de 80g y elástico sujetador.', 8500.00, 40, 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500', 'Papelería y Agendas', (SELECT id FROM subcategorias WHERE nombre = 'Agendas y Cuadernos' LIMIT 1), TRUE),
('Pack Combo Vuelta a Clases', 'Combo súper completo: 24 etiquetas vinílicas, 2 planchas de stickers troquelados, tag para mochila y llavero acrílico personalizado.', 15000.00, 25, 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500', 'Escolar', (SELECT id FROM subcategorias WHERE nombre = 'Combos' LIMIT 1), TRUE),
('Cartel de Bienvenida / Eventos', 'Cartel impreso en alta resolución 30x40cm en papel ilustrativo de 300g para cumpleaños, baby showers o eventos especiales.', 9500.00, 20, 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=500', 'Diseño y Personalizados', (SELECT id FROM subcategorias WHERE nombre = 'Cartelería y Eventos' LIMIT 1), TRUE);
