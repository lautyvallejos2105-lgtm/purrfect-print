const db = require('../config/db');

// OBTENER TODOS LOS PRODUCTOS (Público)
const getProductos = async (req, res) => {
    try {
        const { categoria, subcategoria } = req.query;
        let query = `
            SELECT p.*, s.nombre AS subcategoria 
            FROM productos p 
            LEFT JOIN subcategorias s ON p.subcategoria_id = s.id 
            WHERE p.activo = true
        `;
        let params = [];

        if (categoria) {
            query += ' AND p.categoria = ?';
            params.push(categoria);
        }

        if (subcategoria) {
            query += ' AND s.nombre = ?';
            params.push(subcategoria);
        }

        // Ordenar por más recientes
        query += ' ORDER BY p.created_at DESC';

        const [productos] = await db.query(query, params);
        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener productos' });
    }
};

// OBTENER UN PRODUCTO POR ID (Público)
const getProductoById = async (req, res) => {
    try {
        const { id } = req.params;
        const [productos] = await db.query(`
            SELECT p.*, s.nombre AS subcategoria 
            FROM productos p 
            LEFT JOIN subcategorias s ON p.subcategoria_id = s.id 
            WHERE p.id = ? AND p.activo = true
        `, [id]);
        
        if (productos.length === 0) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.json(productos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener producto' });
    }
};

// CREAR PRODUCTO (Privado)
const createProducto = async (req, res) => {
    try {
        let { nombre, descripcion, precio, stock, categoria, subcategoria, subcategoria_id, en_oferta, porcentaje_descuento } = req.body;
        
        if (!nombre || !precio) {
            return res.status(400).json({ message: 'Nombre y precio son obligatorios' });
        }

        // 1. Obtener/Crear Categoría ID si se pasa el nombre de categoría
        let finalCatId = null;
        if (categoria && categoria.trim() !== '') {
            const [catExists] = await db.query('SELECT * FROM categorias WHERE nombre = ?', [categoria.trim()]);
            if (catExists.length === 0) {
                const [insCat] = await db.query('INSERT INTO categorias (nombre) VALUES (?)', [categoria.trim()]);
                finalCatId = insCat.insertId;
            } else {
                finalCatId = catExists[0].id;
            }
        }

        // 2. Obtener/Crear Subcategoría ID
        let finalSubId = null;
        if (subcategoria_id) {
            finalSubId = parseInt(subcategoria_id, 10);
            
            // Buscar la categoría de la subcategoría para sincronizar el campo legacy 'categoria'
            const [subDetails] = await db.query(
                'SELECT s.nombre as sub_nombre, c.nombre as cat_nombre FROM subcategorias s JOIN categorias c ON s.categoria_id = c.id WHERE s.id = ?',
                [finalSubId]
            );
            if (subDetails.length > 0) {
                categoria = subDetails[0].cat_nombre;
            }
        } else if (subcategoria && subcategoria.trim() !== '' && finalCatId) {
            const subLimpio = subcategoria.trim();
            const [subExists] = await db.query('SELECT * FROM subcategorias WHERE nombre = ? AND categoria_id = ?', [subLimpio, finalCatId]);
            if (subExists.length === 0) {
                const [insSub] = await db.query('INSERT INTO subcategorias (nombre, categoria_id) VALUES (?, ?)', [subLimpio, finalCatId]);
                finalSubId = insSub.insertId;
            } else {
                finalSubId = subExists[0].id;
            }
        }

        // Obtener la url de la imagen si se subió un archivo
        let final_imagen_url = '';
        if (req.file) {
            final_imagen_url = `/uploads/${req.file.filename}`;
        }

        const [result] = await db.query(
            'INSERT INTO productos (nombre, descripcion, precio, stock, imagen_url, categoria, subcategoria_id, en_oferta, porcentaje_descuento) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                nombre, 
                descripcion, 
                parseFloat(precio), 
                parseInt(stock, 10) || 0, 
                final_imagen_url, 
                categoria || '',
                finalSubId,
                en_oferta === 'true' || en_oferta === true || en_oferta === 1 || en_oferta === '1',
                parseInt(porcentaje_descuento, 10) || 0
            ]
        );

        res.status(201).json({ 
            message: 'Producto creado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al crear producto' });
    }
};

// ACTUALIZAR PRODUCTO (Privado)
const updateProducto = async (req, res) => {
    try {
        const { id } = req.params;
        let { nombre, descripcion, precio, stock, imagen_url, categoria, subcategoria, subcategoria_id, activo, en_oferta, porcentaje_descuento } = req.body;

        // 1. Obtener/Crear Categoría ID si se pasa el nombre de categoría
        let finalCatId = null;
        if (categoria && categoria.trim() !== '') {
            const [catExists] = await db.query('SELECT * FROM categorias WHERE nombre = ?', [categoria.trim()]);
            if (catExists.length === 0) {
                const [insCat] = await db.query('INSERT INTO categorias (nombre) VALUES (?)', [categoria.trim()]);
                finalCatId = insCat.insertId;
            } else {
                finalCatId = catExists[0].id;
            }
        }

        // 2. Obtener/Crear Subcategoría ID
        let finalSubId = null;
        if (subcategoria_id) {
            finalSubId = parseInt(subcategoria_id, 10);
            
            // Buscar la categoría de la subcategoría para sincronizar el campo legacy 'categoria'
            const [subDetails] = await db.query(
                'SELECT s.nombre as sub_nombre, c.nombre as cat_nombre FROM subcategorias s JOIN categorias c ON s.categoria_id = c.id WHERE s.id = ?',
                [finalSubId]
            );
            if (subDetails.length > 0) {
                categoria = subDetails[0].cat_nombre;
            }
        } else if (subcategoria && subcategoria.trim() !== '' && finalCatId) {
            const subLimpio = subcategoria.trim();
            const [subExists] = await db.query('SELECT * FROM subcategorias WHERE nombre = ? AND categoria_id = ?', [subLimpio, finalCatId]);
            if (subExists.length === 0) {
                const [insSub] = await db.query('INSERT INTO subcategorias (nombre, categoria_id) VALUES (?, ?)', [subLimpio, finalCatId]);
                finalSubId = insSub.insertId;
            } else {
                finalSubId = subExists[0].id;
            }
        }

        // Obtener la url de la imagen si se subió un archivo
        if (req.file) {
            imagen_url = `/uploads/${req.file.filename}`;
        }

        const [result] = await db.query(
            'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, stock = ?, imagen_url = ?, categoria = ?, subcategoria_id = ?, activo = ?, en_oferta = ?, porcentaje_descuento = ? WHERE id = ?',
            [
                nombre, 
                descripcion, 
                parseFloat(precio), 
                parseInt(stock, 10) || 0, 
                imagen_url, 
                categoria || '', 
                finalSubId, 
                activo !== undefined && activo !== null ? (activo === 'true' || activo === true || activo === 1 || activo === '1') : true,
                en_oferta === 'true' || en_oferta === true || en_oferta === 1 || en_oferta === '1',
                parseInt(porcentaje_descuento, 10) || 0,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        res.json({ message: 'Producto actualizado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al actualizar producto' });
    }
};

// ELIMINAR PRODUCTO (Privado - Borrado Lógico)
const deleteProducto = async (req, res) => {
    try {
        const { id } = req.params;
        // Hacemos borrado lógico para no afectar pedidos anteriores
        const [result] = await db.query('UPDATE productos SET activo = false WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        res.json({ message: 'Producto eliminado (desactivado) exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al eliminar producto' });
    }
};

module.exports = {
    getProductos,
    getProductoById,
    createProducto,
    updateProducto,
    deleteProducto
};
