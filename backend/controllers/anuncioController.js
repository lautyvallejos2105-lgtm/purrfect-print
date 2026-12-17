const db = require('../config/db');
const fs = require('fs');
const path = require('path');

exports.getAnuncios = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM anuncios ORDER BY fecha_creacion DESC');
        res.json(rows);
    } catch (error) {
        console.error('Error al obtener anuncios:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

exports.createAnuncio = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Debe subir un archivo (imagen, video o gif)' });
        }

        const ext = path.extname(req.file.originalname).toLowerCase();
        let tipo = 'image';
        if (ext === '.mp4' || ext === '.webm' || ext === '.ogg' || ext === '.mov') {
            tipo = 'video';
        } else if (ext === '.gif') {
            tipo = 'gif'; // Tratado como imagen en html, pero bueno separarlo internamente
        }

        const urlArchivo = `/uploads/${req.file.filename}`;

        const result = await db.query(
            'INSERT INTO anuncios (url_archivo, tipo) VALUES (?, ?)',
            [urlArchivo, tipo]
        );
        
        // Postgres query returns [meta, fields]
        const meta = result[0];

        res.status(201).json({ 
            message: 'Anuncio subido exitosamente', 
            id: meta.insertId || result.rows?.[0]?.id,
            url_archivo: urlArchivo,
            tipo: tipo
        });
    } catch (error) {
        console.error('Error al crear anuncio:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

exports.deleteAnuncio = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query('SELECT * FROM anuncios WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Anuncio no encontrado' });
        }

        const anuncio = rows[0];
        
        // Borrar de la BD
        await db.query('DELETE FROM anuncios WHERE id = ?', [id]);

        // Borrar el archivo
        if (anuncio.url_archivo) {
            const fileName = anuncio.url_archivo.split('/').pop();
            const filePath = path.join(__dirname, '../uploads', fileName);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        res.json({ message: 'Anuncio eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar anuncio:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};
