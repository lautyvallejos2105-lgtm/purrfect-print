const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function updateAdmin() {
    try {
        const usuarioNuevo = 'Orianaadmin';
        const passwordPlana = 'lautaro21';
        
        // Encriptar la nueva contraseña
        const salt = await bcrypt.genSalt(10);
        const passwordHasheada = await bcrypt.hash(passwordPlana, salt);
        
        console.log('🔄 Conectando a la base de datos...');
        
        // Buscar cualquier administrador existente
        const [rows] = await db.query('SELECT * FROM administradores');
        
        if (rows.length > 0) {
            // Actualizar el primer administrador encontrado con nuevo usuario y contraseña
            const adminId = rows[0].id;
            console.log(`⚠️  Actualizando administrador ID ${adminId}...`);
            await db.query(
                'UPDATE administradores SET usuario = ?, password = ? WHERE id = ?',
                [usuarioNuevo, passwordHasheada, adminId]
            );
            console.log('✅ Credenciales actualizadas correctamente.');
        } else {
            console.log('📥 No existe ningún administrador. Creando uno nuevo...');
            await db.query(
                'INSERT INTO administradores (usuario, password) VALUES (?, ?)',
                [usuarioNuevo, passwordHasheada]
            );
            console.log('✅ Administrador creado con éxito.');
        }
        
        console.log('\n🔐 Credenciales actualizadas:');
        console.log(`👤 Usuario: ${usuarioNuevo}`);
        console.log(`🔑 Contraseña: ${passwordPlana}`);
        
    } catch (error) {
        console.error('❌ Error al actualizar el administrador:', error);
    } finally {
        process.exit();
    }
}

updateAdmin();

