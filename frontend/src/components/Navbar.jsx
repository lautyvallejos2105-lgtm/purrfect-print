import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Home, Hammer, Percent, Sparkles, HelpCircle, Users, User } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import './Navbar.css';

const Navbar = ({ setCategoriaSeleccionada, setFilterPreset, filterPreset }) => {
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();
  
  const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);

  const handleHomeClick = () => {
    if (setCategoriaSeleccionada) setCategoriaSeleccionada('');
    if (setFilterPreset) setFilterPreset('');
    navigate('/', { state: { filterPreset: '' } });
  };

  const handleProductosClick = () => {
    navigate('/todos-los-productos');
  };

  const handleOfertasClick = () => {
    if (setCategoriaSeleccionada) setCategoriaSeleccionada('');
    if (setFilterPreset) setFilterPreset('ofertas');
    navigate('/', { state: { filterPreset: 'ofertas' } });
  };

  const handleNovedadesClick = () => {
    if (setCategoriaSeleccionada) setCategoriaSeleccionada('');
    if (setFilterPreset) setFilterPreset('novedades');
    navigate('/', { state: { filterPreset: 'novedades' } });
  };

  const isHomeActive = location.pathname === '/' && !filterPreset;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={handleHomeClick}>
          <img src={`${import.meta.env.BASE_URL}logo-kawaii.webp`} alt="Purrfect Print Logo" className="brand-logo-img" />
          <span className="brand-title">Purrfect<span className="brand-title-accent">Print</span></span>
        </Link>
        
        <div className="navbar-categories">
          <button 
            onClick={handleHomeClick} 
            className={isHomeActive ? 'active-cat' : ''}
          >
            <Home className="cat-icon" size={16} />
            <span>Home</span>
          </button>
          
          <button 
            onClick={handleProductosClick}
            className={location.pathname === '/todos-los-productos' ? 'active-cat' : ''}
          >
            <Hammer className="cat-icon" size={16} />
            <span>Productos</span>
          </button>
          
          <button 
            onClick={handleOfertasClick}
            className={location.pathname === '/' && filterPreset === 'ofertas' ? 'active-cat' : ''}
          >
            <Percent className="cat-icon" size={16} />
            <span>Ofertas</span>
          </button>
          
          <button 
            onClick={handleNovedadesClick}
            className={location.pathname === '/' && filterPreset === 'novedades' ? 'active-cat' : ''}
          >
            <Sparkles className="cat-icon" size={16} />
            <span>Novedades</span>
          </button>
          
          <button 
            onClick={() => navigate('/support')}
            className={location.pathname === '/support' ? 'active-cat' : ''}
          >
            <HelpCircle className="cat-icon" size={16} />
            <span>Soporte</span>
          </button>
          
          <button 
            onClick={() => navigate('/quienes-somos')}
            className={location.pathname === '/quienes-somos' ? 'active-cat' : ''}
          >
            <Users className="cat-icon" size={16} />
            <span>Quiénes Somos</span>
          </button>
        </div>

        <div className="navbar-actions">
          <Link to="/cart" className="cart-btn" title="Ver Carrito">
            <ShoppingCart size={22} />
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

