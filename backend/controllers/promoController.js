const db = require('../config/db');

// Obtener todas las promos (Público)
const getPromos = async (req, res) => {
    try {
        const [promos] = await db.query('SELECT * FROM promos ORDER BY created_at DESC');
        res.json(promos);
    } catch (error) {
        console.error('Error al obtener promos:', error);
        res.status(500).json({ message: 'Error al obtener promociones' });
    }
};

// Crear nueva promo (Privado - Admin)
const createPromo = async (req, res) => {
    try {
        const { titulo, descripcion, precio, icono } = req.body;
        
        if (!titulo || !precio) {
            return res.status(400).json({ message: 'Título y precio son obligatorios' });
        }

        const [result] = await db.query(
            'INSERT INTO promos (titulo, descripcion, precio, icono) VALUES (?, ?, ?, ?)',
            [titulo, descripcion || '', parseFloat(precio), icono || '💫']
        );

        res.status(201).json({ 
            message: 'Promo creada exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        console.error('Error al crear promo:', error);
        res.status(500).json({ message: 'Error al crear la promoción' });
    }
};

// Eliminar promo (Privado - Admin)
const deletePromo = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM promos WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Promo no encontrada' });
        }

        res.json({ message: 'Promo eliminada exitosamente' });
    } catch (error) {
        console.error('Error al eliminar promo:', error);
        res.status(500).json({ message: 'Error al eliminar la promoción' });
    }
};

module.exports = {
    getPromos,
    createPromo,
    deletePromo
};
