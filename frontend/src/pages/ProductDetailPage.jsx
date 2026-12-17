import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, AlertTriangle, Minus, Plus, Check, Star } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { API_BASE_URL } from '../config';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, agregarAlCarrito } = useContext(CartContext);
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregadoExito, setAgregadoExito] = useState(false);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${API_BASE_URL}/api/productos/${id}`);
        setProduct(response.data);
      } catch (err) {
        console.error('Error al obtener el producto:', err);
        setError(err.response?.data?.message || 'No se pudo cargar la información del producto.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="detail-loading-skeleton">
          <div className="skeleton-container">
            <div className="skeleton-left pulsing"></div>
            <div className="skeleton-right">
              <div className="sk-line small pulsing"></div>
              <div className="sk-line large pulsing"></div>
              <div className="sk-line med pulsing"></div>
              <div className="sk-line price-sk pulsing"></div>
              <div className="sk-line block-sk pulsing"></div>
              <div className="sk-line btn-sk pulsing"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="detail-error-container">
          <AlertTriangle className="error-icon" size={48} />
          <h2>Error al cargar el producto</h2>
          <p>{error || 'El producto solicitado no está disponible o no existe.'}</p>
          <Link to="/" className="btn-back-home">
            <ArrowLeft size={16} />
            <span>Volver a la tienda</span>
          </Link>
        </div>
      </div>
    );
  }

  // Calculate remaining stock based on items already in cart
  const cartItem = cart.find(item => item.producto_id === product.id);
  const qtyInCart = cartItem ? cartItem.cantidad : 0;
  const availableStock = Math.max(0, product.stock - qtyInCart);
  const outOfStock = product.stock <= 0;
  const isNoMoreStock = availableStock <= 0;

  const handleIncrement = () => {
    if (cantidad < availableStock) {
      setCantidad(prev => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (cantidad > 1) {
      setCantidad(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (cantidad > 0 && cantidad <= availableStock) {
      agregarAlCarrito(product, cantidad);
      setAgregadoExito(true);
      setCantidad(1); // Reset local counter
      setTimeout(() => setAgregadoExito(false), 3000);
    }
  };

  const imageUrl = product.imagen_url 
    ? (product.imagen_url.startsWith('http') ? product.imagen_url : `${API_BASE_URL}${product.imagen_url}`)
    : null;

  return (
    <div className="page-container">
      <Navbar />
      
      <main className="detail-main-content">
        {/* Navigation Breadcrumb */}
        <div className="detail-navigation">
          <Link to="/" className="btn-back-catalog">
            <ArrowLeft size={18} />
            <span>Volver al Catálogo</span>
          </Link>
          <div className="breadcrumbs">
            <Link to="/">Inicio</Link>
            <span className="separator">/</span>
            <span className="crumb-category">{product.categoria}</span>
            <span className="separator">/</span>
            <span className="active-crumb">{product.nombre}</span>
          </div>
        </div>

        {/* Product Details Section */}
        <div className="product-detail-layout">
          {/* Left Column: Image */}
          <div className="product-detail-media">
            <div className="detail-image-card">
              {imageUrl ? (
                <img src={imageUrl} alt={product.nombre} className="detail-image" />
              ) : (
                <div className="detail-image-placeholder">Imagen no disponible</div>
              )}
              {outOfStock ? (
                <span className="detail-stock-badge out">Agotado</span>
              ) : product.stock <= 5 ? (
                <span className="detail-stock-badge low">Últimas {product.stock} unidades</span>
              ) : (
                <span className="detail-stock-badge in">Stock Disponible</span>
              )}
              {(product.en_oferta === 1 || product.en_oferta === true) && product.porcentaje_descuento > 0 && (
                <span className="detail-offer-badge">-{product.porcentaje_descuento}% OFF</span>
              )}
            </div>
          </div>

          {/* Right Column: Info & Actions */}
          <div className="product-detail-info">
            <span className="detail-category">{product.categoria}</span>
            <h1 className="detail-title">{product.nombre}</h1>
            
            <div className="detail-rating">
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} fill="#FF851B" color="#FF851B" />
                ))}
              </div>
              <span className="rating-text">Garantía Oficial Purrfect Print</span>
            </div>

            <div className="detail-price-box">
              <span className="detail-price-label">Precio Final</span>
              {(product.en_oferta === 1 || product.en_oferta === true) && product.porcentaje_descuento > 0 ? (
                <div className="detail-price-offer-wrapper">
                  <span className="detail-price-original">${parseFloat(product.precio).toFixed(2)}</span>
                  <h2 className="detail-price offer">
                    ${(parseFloat(product.precio) * (1 - product.porcentaje_descuento / 100)).toFixed(2)}
                  </h2>
                </div>
              ) : (
                <h2 className="detail-price">${parseFloat(product.precio).toFixed(2)}</h2>
              )}
            </div>

            <div className="detail-divider"></div>

            <div className="detail-description-box">
              <h3>Descripción Técnica</h3>
              <p>{product.descripcion || 'Sin descripción detallada disponible.'}</p>
            </div>

            <div className="detail-divider"></div>

            {/* Action Panel */}
            <div className="detail-actions-panel">
              {!outOfStock && (
                <div className="detail-stock-status">
                  <span className="stock-number">Stock Total: <strong>{product.stock} un.</strong></span>
                  {qtyInCart > 0 && (
                    <span className="qty-in-cart-note">
                      Tienes {qtyInCart} en el carrito ({availableStock} disponibles)
                    </span>
                  )}
                </div>
              )}

              {outOfStock ? (
                <div className="stock-alert-box out">
                  <AlertTriangle size={18} />
                  <span>Producto agotado temporalmente. Consultar reposición.</span>
                </div>
              ) : isNoMoreStock ? (
                <div className="stock-alert-box warning">
                  <AlertTriangle size={18} />
                  <span>Ya has agregado todo el stock disponible en tu carrito.</span>
                </div>
              ) : (
                <div className="cart-controls-wrapper">
                  {/* Quantity selector */}
                  <div className="quantity-selector-container">
                    <span className="selector-label">Cantidad</span>
                    <div className="quantity-selector">
                      <button 
                        onClick={handleDecrement}
                        disabled={cantidad <= 1}
                        className="qty-btn"
                        title="Disminuir"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-value">{cantidad}</span>
                      <button 
                        onClick={handleIncrement}
                        disabled={cantidad >= availableStock}
                        className="qty-btn"
                        title="Aumentar"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Add to cart button */}
                  <button 
                    onClick={handleAddToCart}
                    disabled={cantidad <= 0 || isNoMoreStock}
                    className={`btn-add-to-cart-premium ${agregadoExito ? 'success' : ''}`}
                  >
                    {agregadoExito ? (
                      <>
                        <Check size={18} />
                        <span>¡Agregado con éxito!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={18} />
                        <span>Añadir al carrito</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Trust Badges */}
            <div className="detail-trust-badges">
              <div className="trust-badge">
                <Truck className="badge-icon" size={20} />
                <div className="badge-text">
                  <h4>Impresión Express</h4>
                  <p>Entrega rápida de tus pedidos impresos</p>
                </div>
              </div>
              <div className="trust-badge">
                <ShieldCheck className="badge-icon" size={20} />
                <div className="badge-text">
                  <h4>Compra 100% Segura</h4>
                  <p>Control de stock garantizado</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductDetailPage;
