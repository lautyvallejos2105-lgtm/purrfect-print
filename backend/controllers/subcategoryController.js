const db = require('../config/db');

// OBTENER TODAS LAS SUBCATEGORIAS (Público)
const getSubcategorias = async (req, res) => {
    try {
        const { categoria_id } = req.query;
        let query = 'SELECT * FROM subcategorias';
        let params = [];

        if (categoria_id) {
            query += ' WHERE categoria_id = ?';
            params.push(categoria_id);
        }

        query += ' ORDER BY nombre ASC';

        const [subcategorias] = await db.query(query, params);
        res.json(subcategorias);
    } catch (error) {
        console.error('Error al obtener subcategorías:', error);
        res.status(500).json({ message: 'Error al obtener subcategorías' });
    }
};

// CREAR UNA SUBCATEGORIA (Privado - Requiere login)
const createSubcategoria = async (req, res) => {
    try {
        const { nombre, categoria_id } = req.body;
        
        if (!nombre || !categoria_id) {
            return res.status(400).json({ message: 'El nombre y la categoría principal son obligatorios' });
        }

        const nombreLimpio = nombre.trim();

        // Verificar si existe la categoría principal
        const [categoria] = await db.query('SELECT * FROM categorias WHERE id = ?', [categoria_id]);
        if (categoria.length === 0) {
            return res.status(404).json({ message: 'La categoría principal especificada no existe' });
        }

        // Verificar si la subcategoría ya existe en esa categoría
        const [existente] = await db.query('SELECT * FROM subcategorias WHERE nombre = ? AND categoria_id = ?', [nombreLimpio, categoria_id]);
        if (existente.length > 0) {
            return res.status(400).json({ message: 'La subcategoría ya existe en esta categoría' });
        }

        const [result] = await db.query('INSERT INTO subcategorias (nombre, categoria_id) VALUES (?, ?)', [nombreLimpio, categoria_id]);
        
        res.status(201).json({
            id: result.insertId,
            nombre: nombreLimpio,
            categoria_id,
            message: 'Subcategoría creada exitosamente'
        });
    } catch (error) {
        console.error('Error al crear subcategoría:', error);
        res.status(500).json({ message: 'Error al crear la subcategoría' });
    }
};

module.exports = {
    getSubcategorias,
    createSubcategoria
};
