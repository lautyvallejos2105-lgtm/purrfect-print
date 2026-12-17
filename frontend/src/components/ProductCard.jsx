import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShoppingCart } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { API_BASE_URL } from '../config';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { agregarAlCarrito } = useContext(CartContext);
  const outOfStock = product.stock <= 0;
  const isLowStock = !outOfStock && product.stock <= 5;

  const imageUrl = product.imagen_url 
    ? (product.imagen_url.startsWith('http') ? product.imagen_url : `${API_BASE_URL}${product.imagen_url}`)
    : null;

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-link" title="Ver detalles de producto">
        <div className="product-image-wrapper">
          {imageUrl ? (
            <img src={imageUrl} alt={product.nombre} className="product-image" loading="lazy" />
          ) : (
            <div className="product-image-placeholder">Sin imagen</div>
          )}
          {outOfStock ? (
            <span className="badge-stock out">Agotado</span>
          ) : isLowStock ? (
            <span className="badge-stock low">Últimas {product.stock} un.</span>
          ) : null}
          {(product.en_oferta === 1 || product.en_oferta === true) && product.porcentaje_descuento > 0 && (
            <span className="badge-offer">-{product.porcentaje_descuento}% OFF</span>
          )}
          <div className="product-card-hover-overlay">
            <span className="view-details-overlay-btn">
              <Eye size={18} />
              <span>Ver Detalle</span>
            </span>
          </div>
        </div>
      </Link>
      
      <div className="product-info">
        <span className="product-category">{product.categoria}</span>
        <Link to={`/product/${product.id}`} className="product-title-link">
          <h3 className="product-title">{product.nombre}</h3>
        </Link>
        <div className="product-price-container">
          {(product.en_oferta === 1 || product.en_oferta === true) && product.porcentaje_descuento > 0 ? (
            <div className="price-offer-box">
              <span className="price-original">${parseFloat(product.precio).toFixed(2)}</span>
              <span className="price-discounted">
                ${(parseFloat(product.precio) * (1 - product.porcentaje_descuento / 100)).toFixed(2)}
              </span>
            </div>
          ) : (
            <span className="price-regular">${parseFloat(product.precio).toFixed(2)}</span>
          )}
        </div>
        
        <button 
          className="btn-add-cart" 
          onClick={() => agregarAlCarrito(product)}
          disabled={outOfStock}
        >
          <ShoppingCart size={16} />
          <span>{outOfStock ? 'Sin Stock' : 'Añadir al carrito'}</span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
