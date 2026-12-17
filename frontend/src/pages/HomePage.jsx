import { useState, useEffect, useRef, useContext } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, ShoppingCart } from 'lucide-react';
import Navbar from '../components/Navbar';
import ProductGrid from '../components/ProductGrid';
import { CartContext } from '../context/CartContext';
import { API_BASE_URL } from '../config';
import './HomePage.css';

/* ─── Emoji rain optimizado para gama baja ─────────── */
function EmojiRain() {
  // Desactivado completamente por causar severe lag en dispositivos móviles
  return null;
}



/* ─── Catalog Sidebar ──────────────────────────────────── */
function CatalogSidebar({ onCategoryClick, categorias }) {
  const [open, setOpen] = useState(false);

  return (
    <div id="catalog-sidebar" className={`catalog-sidebar ${open ? 'open' : ''}`}>
      <button
        id="catalog-toggle"
        className="catalog-toggle"
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
      >
        <span>CATÁLOGO</span>
      </button>
      <div className="sidebar-content">
        <div className="card-status-dot" />
        <h2>CATÁLOGOS</h2>
        <ul className="catalog-list">
          <li className="accordion">
            <details>
              <summary><span>*</span> Promos y Ofertas ▾</summary>
              <ul>
                <li><a href="#promos" onClick={() => setOpen(false)}>- Promos actuales</a></li>
                <li><a href="#anuncios" onClick={() => setOpen(false)}>- Video Anuncios</a></li>
              </ul>
            </details>
          </li>
          {categorias.map(cat => (
            <li key={cat.id}>
              <a
                href={`#cat-${cat.id}`}
                onClick={() => {
                  setOpen(false);
                  onCategoryClick(cat.nombre);
                }}
              >
                <span>*</span> {cat.nombre}
              </a>
            </li>
          ))}
          <li><a href="#catalogo-productos" onClick={() => { setOpen(false); onCategoryClick(''); }}><span>*</span> Ver todos los productos</a></li>
        </ul>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════ */
const HomePage = () => {
  const { cart, agregarAlCarrito, calcularTotal, eliminarDelCarrito } = useContext(CartContext);
  const [productos, setProductos] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [subcategorias, setSubcategorias] = useState([]);
  const [promos, setPromos] = useState([]);
  const [anuncios, setAnuncios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [subcategoriaSeleccionada, setSubcategoriaSeleccionada] = useState('');
  const [filterPreset, setFilterPreset] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const location = useLocation();

  // Fetch products, categories and promos
  useEffect(() => {
    const fetchCatalogData = async () => {
      setLoading(true);
      try {
        const results = await Promise.allSettled([
          axios.get(`${API_BASE_URL}/api/productos`),
          axios.get(`${API_BASE_URL}/api/categorias`),
          axios.get(`${API_BASE_URL}/api/subcategorias`),
          axios.get(`${API_BASE_URL}/api/promos`),
          axios.get(`${API_BASE_URL}/api/anuncios`)
        ]);

        const [resProd, resCat, resSub, resPromos, resAnuncios] = results;

        if (resProd.status === 'fulfilled') setProductos(resProd.value.data);
        if (resCat.status === 'fulfilled') setCategorias(resCat.value.data);
        if (resSub.status === 'fulfilled') setSubcategorias(Array.isArray(resSub.value.data) ? resSub.value.data : []);
        if (resPromos.status === 'fulfilled') setPromos(Array.isArray(resPromos.value.data) ? resPromos.value.data : []);
        if (resAnuncios.status === 'fulfilled') setAnuncios(Array.isArray(resAnuncios.value.data) ? resAnuncios.value.data : []);
        
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalogData();
  }, []);

  // Listen to nav state
  useEffect(() => {
    if (location.state) {
      if (location.state.selectCategory !== undefined) {
        setCategoriaSeleccionada(location.state.selectCategory);
        setSubcategoriaSeleccionada('');
      }
      if (location.state.filterPreset !== undefined) {
        setFilterPreset(location.state.filterPreset);
        if (location.state.filterPreset) {
          setCategoriaSeleccionada('');
          setSubcategoriaSeleccionada('');
        }
      }
    }
  }, [location.state]);

  // Client-side filtering
  useEffect(() => {
    let result = productos;
    if (categoriaSeleccionada) result = result.filter(p => p.categoria === categoriaSeleccionada);
    if (subcategoriaSeleccionada) result = result.filter(p => p.subcategoria === subcategoriaSeleccionada);
    if (filterPreset === 'ofertas') result = result.filter(p => p.en_oferta === 1 || p.en_oferta === true || p.en_oferta === '1');
    else if (filterPreset === 'novedades') result = [...result].sort((a, b) => b.id - a.id).slice(0, 3);
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.nombre.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q));
    }
    setFilteredProducts(result);
  }, [productos, categoriaSeleccionada, subcategoriaSeleccionada, filterPreset, searchQuery]);

  const scrollToCatalog = () => {
    setTimeout(() => {
      document.getElementById('catalogo-productos')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="page-container">
      {/* Background elements */}
      <div className="bg-pattern" />
      <EmojiRain />

      <Navbar
        setCategoriaSeleccionada={setCategoriaSeleccionada}
        setFilterPreset={setFilterPreset}
        filterPreset={filterPreset}
      />

      <main className="main-content">
        {/* Kawaii window — fiel al original */}
        <section className="kawaii-window">

          {/* Welcome */}
          <div className="welcome-message">
            <h1>¡Bienvenid@ a Purrfect Print Design! 🐾</h1>
            <p>Creamos detalles que llenan de color tus días y eventos. Todo hecho a mano con dedicación</p>
          </div>

          {/* Search bar */}
          <div className="search-wrapper" style={{ flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
            <div className="search-bar-container">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              {searchQuery && (
                <button className="clear-search-btn" onClick={() => setSearchQuery('')}>×</button>
              )}
            </div>
            
            <Link
              to="/todos-los-productos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #FF851B, #FF9F43)',
                color: 'white',
                textDecoration: 'none',
                padding: '12px 24px',
                borderRadius: '30px',
                fontWeight: '800',
                fontSize: '1rem',
                border: '3px solid #4A3F6B',
                boxShadow: '4px 4px 0px #4A3F6B',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              className="view-all-btn"
            >
              🛍️ Ver todos los productos
            </Link>
          </div>

          <div className="schedule-grid">

            {/* PROMOS card */}
            <div className="kcard kcard-white promo-card" id="promos">
              <div className="kcard-header" style={{ justifyContent: 'center' }}>
                <span className="tag">PROMOS</span>
              </div>
              {promos.length === 0 ? (
                <div style={{ padding: '1.5rem 1rem', textAlign: 'center', color: '#888', fontSize: '0.9rem', fontStyle: 'italic' }}>
                  Sin promociones activas por el momento
                </div>
              ) : (
                promos.map(p => (
                  <div key={p.id} className="promo-group-item" style={{ marginBottom: '1rem' }}>
                    <div className="school-title">
                      <h3>{p.icono || '+'} {p.titulo}</h3>
                    </div>
                    <div className="promo-items">
                      <div className="promo-item">
                        <span className="promo-icon">{p.icono || '*'}</span>
                        <div className="promo-details">
                          <span className="promo-title">{p.descripcion}</span>
                          <span className="promo-price">${parseFloat(p.precio).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => agregarAlCarrito({
                        id: `promo-${p.id}`,
                        nombre: `Promo: ${p.titulo}`,
                        precio: p.precio,
                        imagen_url: null,
                        stock: 99,
                        en_oferta: false,
                        porcentaje_descuento: 0
                      })}
                      style={{
                        width: '100%',
                        marginTop: '0.5rem',
                        background: '#FF851B',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 14px',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        transition: 'background 0.2s'
                      }}
                    >
                      <ShoppingCart size={15} />
                      Reclamar esta promo
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* ANUNCIOS (video/image section) */}
            {anuncios.length > 0 && (
              <div className="ads-section" id="anuncios">
                <div className="ads-header">
                  <span className="tag">ANUNCIOS 📺</span>
                </div>
                <div className="ads-container">
                  {anuncios.map(ad => (
                    <div key={ad.id} className="video-card">
                      {ad.tipo === 'video' ? (
                        <video src={`${API_BASE_URL}${ad.url_archivo}`} autoPlay muted loop playsInline controls={false} />
                      ) : (
                        <img loading="lazy" src={`${API_BASE_URL}${ad.url_archivo}`} alt="Anuncio" style={{ width: '100%', height: 'auto', display: 'block' }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Categorías con sus productos ── */}
            {categorias.map(cat => {
              const productosDeCategoria = productos.filter(p => p.categoria === cat.nombre);
              return (
                <div key={cat.id} id={`cat-${cat.id}`}>
                  {/* Separador visual de categoría */}
                  <div className="kcard kcard-wide kcard-pink-gradient" style={{ marginBottom: '1rem' }}>
                    <div className="kcard-row">
                      <div className="status-toggle" />
                      <h2 style={{ color: 'white', fontFamily: "'Quicksand', sans-serif", fontWeight: 800, fontSize: '1.5rem' }}>
                        {cat.nombre}
                      </h2>
                      <div className="kcard-decorations">
                        <span>*</span>
                        <span className="kitty-face">^.^</span>
                        <span>*</span>
                      </div>
                    </div>
                  </div>
                  {/* Productos de esta categoría */}
                  {productosDeCategoria.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#aaa', fontStyle: 'italic', padding: '1rem 0', marginBottom: '1.5rem' }}>
                      Productos proximamente...
                    </div>
                  ) : (
                    <ProductGrid products={productosDeCategoria} loading={false} />
                  )}
                </div>
              );
            })}

          </div>

          {/* Productos sin categoría o vista general si hay búsqueda activa */}
          {(searchQuery.trim() || categoriaSeleccionada || filterPreset) && (
            <div id="catalogo-productos" style={{ marginTop: '40px' }}>
              <div className="welcome-message" style={{ marginBottom: '20px' }}>
                <h1 style={{ fontSize: '1.5rem' }}>Resultados de busqueda</h1>
              </div>
              <ProductGrid products={filteredProducts} loading={loading} />
            </div>
          )}

          {/* Window footer */}
          <footer className="window-footer">
            <span className="social-text">Purrfect Print Design</span>
            <span className="designer-tag">PURRFECT PRINT DESIGN</span>
          </footer>
        </section>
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
          animation: 'slideInUp 0.3s ease-out'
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
              transition: 'background 0.2s'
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

export default HomePage;

