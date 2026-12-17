import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Search, ShoppingCart, SlidersHorizontal, ArrowUpDown, Tag, ArrowUp, ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProductGrid from '../components/ProductGrid';
import { CartContext } from '../context/CartContext';
import { API_BASE_URL } from '../config';
import './AllProductsPage.css';

const AllProductsPage = () => {
  const { cart, agregarAlCarrito, calcularTotal, eliminarDelCarrito } = useContext(CartContext);
  const [productos, setProductos] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState(''); // 'asc' | 'desc' | ''

  // Fetch products and categories
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [resProductos, resCategorias] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/productos`),
          axios.get(`${API_BASE_URL}/api/categorias`),
        ]);
        setProductos(resProductos.data);
        setCategorias(resCategorias.data);
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter and sort products
  useEffect(() => {
    let result = [...productos];

    // Filter by Category
    if (categoriaSeleccionada) {
      result = result.filter(p => p.categoria === categoriaSeleccionada);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        (p.descripcion && p.descripcion.toLowerCase().includes(q))
      );
    }

    // Sort by Price
    if (sortOrder === 'asc') {
      result.sort((a, b) => parseFloat(a.precio) - parseFloat(b.precio));
    } else if (sortOrder === 'desc') {
      result.sort((a, b) => parseFloat(b.precio) - parseFloat(a.precio));
    }

    setFilteredProducts(result);
  }, [productos, categoriaSeleccionada, searchQuery, sortOrder]);

  const clearFilters = () => {
    setCategoriaSeleccionada('');
    setSearchQuery('');
    setSortOrder('');
  };

  return (
    <div className="page-container">
      <div className="bg-pattern" />
      <Navbar />

      <main className="main-content">
        <div className="all-products-layout">
          {/* Sidebar de filtros */}
          <aside className="filters-sidebar">
            <div className="sidebar-header-title">
              <SlidersHorizontal size={18} />
              <span>Filtros 🐾</span>
            </div>

            {/* Buscador */}
            <div className="filter-section">
              <h4 className="filter-title">Buscar</h4>
              <div className="sidebar-search-container">
                <Search className="search-icon" size={16} />
                <input
                  type="text"
                  placeholder="Nombre de producto..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="sidebar-search-input"
                />
                {searchQuery && (
                  <button className="clear-search-btn" onClick={() => setSearchQuery('')}>×</button>
                )}
              </div>
            </div>

            {/* Ordenar */}
            <div className="filter-section">
              <h4 className="filter-title">Ordenar por precio</h4>
              <div className="sort-buttons-container">
                <button
                  className={`sort-btn ${sortOrder === 'asc' ? 'active' : ''}`}
                  onClick={() => setSortOrder(prev => prev === 'asc' ? '' : 'asc')}
                >
                  <ArrowUp size={14} /> Menor a Mayor
                </button>
                <button
                  className={`sort-btn ${sortOrder === 'desc' ? 'active' : ''}`}
                  onClick={() => setSortOrder(prev => prev === 'desc' ? '' : 'desc')}
                >
                  <ArrowDown size={14} /> Mayor a Menor
                </button>
              </div>
            </div>

            {/* Categorías */}
            <div className="filter-section">
              <h4 className="filter-title">Categorías</h4>
              <ul className="categories-filter-list">
                <li>
                  <button
                    className={`category-filter-btn ${categoriaSeleccionada === '' ? 'active' : ''}`}
                    onClick={() => setCategoriaSeleccionada('')}
                  >
                    <Tag size={12} />
                    <span>Todas las categorías</span>
                  </button>
                </li>
                {categorias.map(cat => (
                  <li key={cat.id}>
                    <button
                      className={`category-filter-btn ${categoriaSeleccionada === cat.nombre ? 'active' : ''}`}
                      onClick={() => setCategoriaSeleccionada(cat.nombre)}
                    >
                      <Tag size={12} />
                      <span>{cat.nombre}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Botón limpiar */}
            {(categoriaSeleccionada || searchQuery || sortOrder) && (
              <button className="clear-all-filters-btn" onClick={clearFilters}>
                Limpiar filtros ✕
              </button>
            )}
          </aside>

          {/* Grid principal de productos */}
          <section className="products-results-area">
            <div className="results-header-kawaii">
              <div className="results-title-info">
                <h2>🛍️ Todos los Productos</h2>
                <span className="results-badge">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
                </span>
              </div>
              <div className="kawaii-bar-dots">
                <span className="kitty-smile">ฅ^•ﻌ•^ฅ</span>
              </div>
            </div>

            <div className="results-grid-container">
              <ProductGrid products={filteredProducts} loading={loading} />
            </div>
          </section>
        </div>
      </main>

      {/* 🛒 Minicarrito Lateral Flotante y Dinámico */}
      {cart.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '320px',
          background: '#ffffff',
          border: '3px solid #4A3F6B',
          borderRadius: '24px',
          boxShadow: '8px 8px 0px #4A3F6B',
          zIndex: 999,
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          maxHeight: '400px',
          overflowY: 'auto',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2.5px dashed #FFB7D5', paddingBottom: '0.5rem' }}>
            <span style={{ fontWeight: '800', color: '#4A3F6B', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              🛒 Tu Pedido ({cart.reduce((a, b) => a + b.cantidad, 0)})
            </span>
            <span style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 'bold' }}>ฅ^•ﻌ•^ฅ</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', maxHeight: '200px', paddingRight: '4px' }}>
            {cart.map(item => (
              <div key={item.producto_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', background: '#F8FAFC', padding: '6px 10px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ flex: 1, paddingRight: '8px' }}>
                  <div style={{ fontWeight: '700', color: '#4A3F6B' }}>{item.nombre}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    {item.cantidad} x ${parseFloat(item.precio_unitario).toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={() => eliminarDelCarrito(item.producto_id)}
                  style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontWeight: '800', fontSize: '1rem', padding: '4px' }}
                  title="Quitar del carrito"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '2px dashed #E2E8F0', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#4A3F6B' }}>Total:</span>
            <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#16A34A' }}>
              ${calcularTotal().toFixed(2)}
            </span>
          </div>

          <Link
            to="/cart"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              background: '#FF851B',
              color: 'white',
              textDecoration: 'none',
              padding: '10px',
              borderRadius: '12px',
              fontWeight: '800',
              fontSize: '0.9rem',
              textAlign: 'center',
              boxShadow: '0px 4px 6px rgba(0,0,0,0.05)',
            }}
          >
            <ShoppingCart size={16} />
            Pedir por WhatsApp 💬
          </Link>
        </div>
      )}
    </div>
  );
};

export default AllProductsPage;
