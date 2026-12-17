import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('purrfect_print_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('purrfect_print_cart', JSON.stringify(cart));
  }, [cart]);

  const agregarAlCarrito = (producto, cantidad = 1) => {
    const getProductPrice = (p) => {
      const isOffer = p.en_oferta === 1 || p.en_oferta === true;
      if (isOffer && p.porcentaje_descuento > 0) {
        const basePrice = parseFloat(p.precio);
        const discount = parseInt(p.porcentaje_descuento, 10);
        return basePrice * (1 - discount / 100);
      }
      return parseFloat(p.precio);
    };

    setCart((prevCart) => {
      const itemExistente = prevCart.find((item) => item.producto_id === producto.id);
      if (itemExistente) {
        return prevCart.map((item) =>
          item.producto_id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }
      return [...prevCart, { 
        producto_id: producto.id, 
        nombre: producto.nombre,
        precio_unitario: getProductPrice(producto),
        cantidad: cantidad,
        imagen_url: producto.imagen_url
      }];
    });
  };

  const eliminarDelCarrito = (productoId) => {
    setCart((prevCart) => prevCart.filter((item) => item.producto_id !== productoId));
  };

  const actualizarCantidad = (productoId, cantidad) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(productoId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.producto_id === productoId ? { ...item, cantidad } : item
      )
    );
  };

  const vaciarCarrito = () => {
    setCart([]);
    localStorage.removeItem('purrfect_print_cart');
  };

  const calcularTotal = () => {
    return cart.reduce((total, item) => total + (item.precio_unitario * item.cantidad), 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        agregarAlCarrito,
        eliminarDelCarrito,
        actualizarCantidad,
        vaciarCarrito,
        calcularTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
