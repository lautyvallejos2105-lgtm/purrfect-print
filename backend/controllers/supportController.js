const db = require('../config/db');

const createMessage = async (req, res) => {
    try {
        const { nombre, email, telefono, asunto, mensaje } = req.body;
        if (!nombre || !email || !asunto || !mensaje) {
            return res.status(400).json({ message: 'Todos los campos marcados con * son obligatorios' });
        }
        if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100 || nombre.length > 100 ||
            asunto.length > 200 || mensaje.length > 5000 || (telefono && String(telefono).length > 50)) {
            return res.status(400).json({ message: 'Revisá los datos ingresados (correo inválido o textos demasiado largos).' });
        }

        await db.query(
            'INSERT INTO mensajes_soporte (nombre, email, telefono, asunto, mensaje) VALUES (?, ?, ?, ?, ?)',
            [nombre, email, telefono || null, asunto, mensaje]
        );

        res.status(201).json({ message: 'Mensaje de soporte registrado con éxito' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al enviar el mensaje de soporte' });
    }
};

const getMessages = async (req, res) => {
    try {
        const [messages] = await db.query('SELECT * FROM mensajes_soporte ORDER BY created_at DESC');
        res.json(messages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener mensajes de soporte' });
    }
};

// ELIMINAR MENSAJE DE SOPORTE (Privado - Administrador)
const deleteMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM mensajes_soporte WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Mensaje no encontrado' });
        }

        res.json({ message: 'Mensaje de soporte eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar mensaje de soporte:', error);
        res.status(500).json({ message: 'Error al eliminar el mensaje de soporte' });
    }
};

// MARCAR COMO RESPONDIDO / PENDIENTE (Privado - Administrador)
const setReplied = async (req, res) => {
    try {
        const { id } = req.params;
        const respondido = req.body.respondido === true || req.body.respondido === 'true';
        const [result] = await db.query('UPDATE mensajes_soporte SET respondido = ? WHERE id = ?', [respondido, id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Mensaje no encontrado' });
        }
        res.json({ message: 'Estado actualizado', respondido });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al actualizar el mensaje' });
    }
};

module.exports = {
    setReplied,
    createMessage,
    getMessages,
    deleteMessage
};
