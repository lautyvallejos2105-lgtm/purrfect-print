const db = require('../config/db');

// OBTENER TODAS LAS CATEGORIAS (Público)
const getCategorias = async (req, res) => {
    try {
        const [categorias] = await db.query('SELECT * FROM categorias ORDER BY nombre ASC');
        res.json(categorias);
    } catch (error) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({ message: 'Error al obtener categorías' });
    }
};

// CREAR UNA CATEGORIA (Privado - Requiere login)
const createCategoria = async (req, res) => {
    try {
        const { nombre } = req.body;
        
        if (!nombre || nombre.trim() === '') {
            return res.status(400).json({ message: 'El nombre de la categoría es obligatorio' });
        }

        const nombreLimpio = nombre.trim();

        // Verificar si ya existe
        const [existente] = await db.query('SELECT * FROM categorias WHERE nombre = ?', [nombreLimpio]);
        if (existente.length > 0) {
            return res.status(400).json({ message: 'La categoría ya existe' });
        }

        const [result] = await db.query('INSERT INTO categorias (nombre) VALUES (?)', [nombreLimpio]);
        
        res.status(201).json({
            id: result.insertId,
            nombre: nombreLimpio,
            message: 'Categoría creada exitosamente'
        });
    } catch (error) {
        console.error('Error al crear categoría:', error);
        res.status(500).json({ message: 'Error al crear la categoría' });
    }
};


// ELIMINAR UNA CATEGORIA (Privado - Administrador)
const deleteCategoria = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Primero, desligar o validar subcategorías/productos que dependen de esta categoría
        // Para simplificar, actualizaremos los productos de esta categoría a NULL o sin categoría
        await db.query('UPDATE productos SET categoria = NULL WHERE categoria = (SELECT nombre FROM categorias WHERE id = ?)', [id]);
        await db.query('DELETE FROM subcategorias WHERE categoria_id = ?', [id]);
        
        const [result] = await db.query('DELETE FROM categorias WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Categoría no encontrada' });
        }

        res.json({ message: 'Categoría eliminada exitosamente' });
    } catch (error) {
        console.error('Error al eliminar categoría:', error);
        res.status(500).json({ message: 'Error al eliminar la categoría' });
    }
};

module.exports = {
    getCategorias,
    createCategoria,
    deleteCategoria
};

