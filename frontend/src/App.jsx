import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import HomePage from './pages/HomePage';
import CartPage from './pages/CartPage';
import ProductDetailPage from './pages/ProductDetailPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { LoginPage } from './pages/LoginPage';
import { SupportPage } from './pages/SupportPage';
import AllProductsPage from './pages/AllProductsPage';
import AboutPage from './pages/AboutPage';
import SplashScreen from './components/SplashScreen';
import './index.css';

function App() {
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('splashSeen'));
  const finishSplash = () => {
    sessionStorage.setItem('splashSeen', '1');
    setShowSplash(false);
  };

  return (
    <>
      {showSplash && <SplashScreen onComplete={finishSplash} />}
      <CartProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/todos-los-productos" element={<AllProductsPage />} />
          <Route path="/panel-operaciones-privado" element={<AdminDashboard />} />
          <Route path="/acceso-privado-purrfect" element={<LoginPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/quienes-somos" element={<AboutPage />} />
        </Routes>
      </Router>
    </CartProvider>
    </>
  );
}

export default App;
