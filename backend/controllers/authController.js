const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const login = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({ message: 'Usuario y password son requeridos' });
        }

        // Buscar el administrador en la BD
        const [admins] = await db.query('SELECT * FROM administradores WHERE usuario = ?', [usuario]);
        
        if (admins.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        const admin = admins[0];

        // Comparar password usando bcrypt
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        // Generar JWT
        const token = jwt.sign(
            { id: admin.id, usuario: admin.usuario },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login exitoso',
            token
        });

    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

module.exports = {
    login
};
