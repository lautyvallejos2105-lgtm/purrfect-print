import React from 'react';
import ProductCard from './ProductCard';
import './ProductGrid.css';

const ProductGrid = ({ products, loading }) => {
  if (loading) {
    return (
      <div className="product-grid">
        {[...Array(8)].map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton-image pulsing"></div>
            <div className="skeleton-info">
              <div className="skeleton-text category pulsing"></div>
              <div className="skeleton-text title pulsing"></div>
              <div className="skeleton-text price pulsing"></div>
              <div className="skeleton-btn pulsing"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="catalog-empty-state">
        <div className="empty-state-icon">!</div>
        <h3>Sin coincidencias</h3>
        <p>No se encontraron productos que coincidan con la búsqueda o categoría seleccionada.</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
