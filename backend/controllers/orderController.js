const db = require('../config/db');

// CREAR PEDIDO (Público - Clientes anónimos)
const createPedido = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const { nombre_cliente, telefono_cliente, direccion_envio, items } = req.body;

        if (!nombre_cliente || !telefono_cliente || !direccion_envio || !items || items.length === 0) {
            return res.status(400).json({ message: 'Todos los datos del cliente y al menos un producto son obligatorios' });
        }

        await connection.beginTransaction();

        // 1. Calcular el total
        let total = 0;
        for (const item of items) {
            total += (parseFloat(item.precio_unitario) * parseInt(item.cantidad));
        }

        // 2. Insertar en la tabla 'pedidos' — usar comillas SIMPLES para el literal 'Pendiente'
        const [pedidoResult] = await connection.query(
            "INSERT INTO pedidos (nombre_cliente, telefono_cliente, direccion_envio, total, estado) VALUES (?, ?, ?, ?, 'Pendiente')",
            [nombre_cliente, telefono_cliente, direccion_envio, total]
        );
        const pedido_id = pedidoResult.insertId;

        // 3. Procesar cada ítem
        for (const item of items) {
            const esPromo = String(item.producto_id).startsWith('promo-');

            if (!esPromo) {
                // Descontar stock del producto real
                const [updateStock] = await connection.query(
                    'UPDATE productos SET stock = stock - ? WHERE id = ? AND stock >= ? AND activo = true',
                    [item.cantidad, item.producto_id, item.cantidad]
                );

                if (updateStock.affectedRows === 0) {
                    throw new Error(`Stock insuficiente o producto inactivo (ID: ${item.producto_id})`);
                }

                // Insertar detalle con producto real
                await connection.query(
                    'INSERT INTO detalle_pedidos (pedido_id, producto_id, nombre_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?, ?)',
                    [pedido_id, item.producto_id, item.nombre || null, item.cantidad, item.precio_unitario]
                );
            } else {
                // Guardar también los ítems de promo con su nombre
                await connection.query(
                    'INSERT INTO detalle_pedidos (pedido_id, producto_id, nombre_producto, cantidad, precio_unitario) VALUES (?, NULL, ?, ?, ?)',
                    [pedido_id, item.nombre || 'Promoción', item.cantidad, item.precio_unitario]
                );
            }

        }

        await connection.commit();
        res.status(201).json({ message: 'Pedido creado exitosamente', pedido_id });
    } catch (error) {
        await connection.rollback();
        console.error('Error en la transacción de pedido:', error);
        res.status(400).json({ message: error.message || 'Error al procesar el pedido' });
    } finally {
        connection.release();
    }
};

// OBTENER TODOS LOS PEDIDOS (Privado - Administrador)
const getPedidos = async (req, res) => {
    try {
        const [pedidos] = await db.query('SELECT * FROM pedidos ORDER BY created_at DESC');
        if (pedidos.length === 0) return res.json([]);

        const [detalles] = await db.query(
            `SELECT dp.pedido_id, dp.producto_id, dp.cantidad, dp.precio_unitario,
                    COALESCE(dp.nombre_producto, p.nombre, 'Producto') AS nombre
             FROM detalle_pedidos dp
             LEFT JOIN productos p ON p.id = dp.producto_id
             ORDER BY dp.id ASC`
        );

        const byPedido = {};
        for (const d of detalles) {
            if (!byPedido[d.pedido_id]) byPedido[d.pedido_id] = [];
            byPedido[d.pedido_id].push({
                producto_id: d.producto_id,
                nombre: d.nombre,
                cantidad: d.cantidad,
                precio_unitario: d.precio_unitario,
            });
        }

        const result = pedidos.map((p) => ({
            ...p,
            items: byPedido[p.id] || [],
        }));

        res.json(result);
    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        res.status(500).json({ message: 'Error al obtener pedidos' });
    }
};

// ACTUALIZAR ESTADO DEL PEDIDO (Privado - Administrador)
const updateEstadoPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        
        const estadosValidos = ['Pendiente', 'Preparando', 'Enviado', 'Entregado'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ message: 'Estado no válido' });
        }

        const [result] = await db.query(
            'UPDATE pedidos SET estado = ? WHERE id = ?',
            [estado, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }

        res.json({ message: 'Estado del pedido actualizado' });
    } catch (error) {
        console.error('Error al actualizar estado:', error);
        res.status(500).json({ message: 'Error al actualizar el estado del pedido' });
    }
};

// ELIMINAR PEDIDO (Privado - Administrador)
const deletePedido = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM pedidos WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }

        res.json({ message: 'Pedido eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar pedido:', error);
        res.status(500).json({ message: 'Error al eliminar el pedido' });
    }
};

module.exports = {
    createPedido,
    getPedidos,
    updateEstadoPedido,
    deletePedido
};
