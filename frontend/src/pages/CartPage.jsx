import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Trash2, MessageCircle } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { API_BASE_URL } from '../config';
import './CartPage.css';

const NUMERO_WHATSAPP_VENDEDOR = '5491169326686'; 

const CartPage = () => {
  const { cart, actualizarCantidad, eliminarDelCarrito, vaciarCarrito, calcularTotal } = useContext(CartContext);
  
  const [formData, setFormData] = useState({
    nombre_cliente: '',
    telefono_cliente: '',
    direccion_envio: ''
  });
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const enviarWhatsApp = (pedidoId) => {
    let mensaje = `*Hola! Estoy interesado en realizar una compra desde la web* (Purrfect Print)\n\n`;
    
    if (pedidoId) {
      mensaje += `*PEDIDO #${pedidoId}*\n\n`;
    }

    const promosInCart = cart.filter(item => String(item.producto_id).startsWith('promo-'));
    const productsInCart = cart.filter(item => !String(item.producto_id).startsWith('promo-'));

    if (promosInCart.length > 0) {
      mensaje += `*-- PROMOS SOLICITADAS --*\n`;
      promosInCart.forEach((item, idx) => {
        const subtotalItem = (item.precio_unitario * item.cantidad).toLocaleString('es-AR', { minimumFractionDigits: 2 });
        mensaje += `• *${item.nombre}*\n  Cantidad: ${item.cantidad} x $${parseFloat(item.precio_unitario).toLocaleString('es-AR', { minimumFractionDigits: 2 })} = *$${subtotalItem}*\n`;
      });
      mensaje += `\n`;
    }

    if (productsInCart.length > 0) {
      if (promosInCart.length > 0) {
        mensaje += `--------------------------------\n\n`; // Línea de separación clara
      }
      mensaje += `*-- PRODUCTOS SOLICITADOS --*\n`;
      productsInCart.forEach((item, idx) => {
        const subtotalItem = (item.precio_unitario * item.cantidad).toLocaleString('es-AR', { minimumFractionDigits: 2 });
        const fotoUrl = item.imagen_url
          ? (item.imagen_url.startsWith('http') ? item.imagen_url : `${API_BASE_URL}${item.imagen_url}`)
          : null;
        mensaje += `${idx + 1}. *${item.nombre}*\n   Cantidad: ${item.cantidad} x $${parseFloat(item.precio_unitario).toLocaleString('es-AR', { minimumFractionDigits: 2 })} = *$${subtotalItem}*\n`;
        if (fotoUrl) {
          mensaje += `   Foto: ${fotoUrl}\n`;
        }
      });
      mensaje += `\n`;
    }

    const totalFormateado = calcularTotal().toLocaleString('es-AR', { minimumFractionDigits: 2 });
    mensaje += `================================\n`;
    mensaje += `*TOTAL GENERAL: $${totalFormateado}*\n`;
    mensaje += `================================\n\n`;

    mensaje += `*-- DATOS PARA LA ENTREGA --*\n`;
    mensaje += `Nombre: ${formData.nombre_cliente}\n`;
    mensaje += `Telefono: ${formData.telefono_cliente}\n`;
    mensaje += `Direccion: ${formData.direccion_envio}\n`;

    const urlWhatsApp = `https://wa.me/${NUMERO_WHATSAPP_VENDEDOR}?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        items: cart.map(item => ({
          producto_id: item.producto_id,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario
        }))
      };

      const response = await axios.post(`${API_BASE_URL}/api/pedidos`, payload);
      const pedidoId = response.data.pedido_id;

      enviarWhatsApp(pedidoId);
      setOrderSuccess(pedidoId);
      vaciarCarrito();
    } catch (err) {
      enviarWhatsApp(null);
      vaciarCarrito();
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="cart-page success-view">
        <div className="success-card">
          <h2>¡Pedido Enviado por WhatsApp! 🎉</h2>
          <p>Tu mensaje fue generado y la orden fue registrada con éxito.</p>
          <div className="order-id-badge">Pedido #{orderSuccess}</div>
          <p className="success-note">Se abrió WhatsApp para chatear directamente con el vendedor.</p>
          <Link to="/" className="btn-primary">Volver a la tienda</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <Link to="/" className="back-link"><ArrowLeft size={20} /> Volver a comprar</Link>
        <h1>Tu Carrito</h1>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <p>Tu carrito está vacío.</p>
          <Link to="/" className="btn-primary">Descubrir productos</Link>
        </div>
      ) : (
        <div className="cart-content">
          <div className="cart-items-section">
            {cart.map(item => {
              const imageUrl = item.imagen_url 
                ? (item.imagen_url.startsWith('http') ? item.imagen_url : `${API_BASE_URL}${item.imagen_url}`)
                : null;
              return (
                <div key={item.producto_id} className="cart-item">
                  <div className="cart-item-img">
                    {imageUrl ? <img loading="lazy" src={imageUrl} alt={item.nombre} /> : <div className="placeholder" />}
                  </div>
                  <div className="cart-item-details">
                    <h3>{item.nombre}</h3>
                    <p className="cart-item-price">${parseFloat(item.precio_unitario).toFixed(2)} c/u</p>
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty-controls">
                      <button onClick={() => actualizarCantidad(item.producto_id, item.cantidad - 1)}>-</button>
                      <span>{item.cantidad}</span>
                      <button onClick={() => actualizarCantidad(item.producto_id, item.cantidad + 1)}>+</button>
                    </div>
                    <div className="cart-item-subtotal">
                      ${(item.precio_unitario * item.cantidad).toFixed(2)}
                    </div>
                    <button className="btn-remove" onClick={() => eliminarDelCarrito(item.producto_id)}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
            
            <div className="cart-total-row">
              <h3>Total General:</h3>
              <h3 className="total-amount">${calcularTotal().toFixed(2)}</h3>
            </div>
          </div>

          <div className="checkout-section">
            <div className="checkout-card">
              <h2>Completar Pedido</h2>
              <p>Ingresa tus datos para comunicarte directamente por WhatsApp con el vendedor.</p>
              
              {error && <div className="alert-error">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Nombre Completo</label>
                  <input 
                    type="text" 
                    name="nombre_cliente" 
                    value={formData.nombre_cliente} 
                    onChange={handleInputChange} 
                    required 
                    placeholder="Ej. Juan Pérez"
                  />
                </div>
                
                <div className="form-group">
                  <label>Teléfono de Contacto</label>
                  <input 
                    type="tel" 
                    name="telefono_cliente" 
                    value={formData.telefono_cliente} 
                    onChange={handleInputChange} 
                    required 
                    placeholder="Ej. 11 2345 6789"
                  />
                </div>
                
                <div className="form-group">
                  <label>Dirección de Envío</label>
                  <textarea 
                    name="direccion_envio" 
                    value={formData.direccion_envio} 
                    onChange={handleInputChange} 
                    required 
                    placeholder="Ej. Av. Siempreviva 742, CABA"
                    rows="3"
                  />
                </div>

                <button type="submit" className="btn-whatsapp-submit" disabled={loading}>
                  <MessageCircle size={22} />
                  {loading ? 'Preparando...' : 'Comunicarse por WhatsApp'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;

