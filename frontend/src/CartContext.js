import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  // Load cart from localStorage on mount
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('longitude-cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('longitude-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (part, quantity = 1) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.part_number === part.part_number);
      
      if (existingItem) {
        // Check if adding would exceed stock
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > part.stock) {
          alert(`Only ${part.stock} available in stock. You already have ${existingItem.quantity} in your cart.`);
          return currentCart;
        }
        
        // Update quantity if item already in cart
        return currentCart.map(item =>
          item.part_number === part.part_number
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        // Check stock before adding new item
        if (quantity > part.stock) {
          alert(`Only ${part.stock} available in stock.`);
          return currentCart;
        }
        
        // Add new item to cart
        return [...currentCart, { ...part, quantity }];
      }
    });
  };

  const removeFromCart = (partNumber) => {
    setCart(currentCart => currentCart.filter(item => item.part_number !== partNumber));
  };

  const updateQuantity = (partNumber, quantity) => {
    if (quantity <= 0) {
      removeFromCart(partNumber);
      return;
    }
    
    setCart(currentCart =>
      currentCart.map(item => {
        if (item.part_number === partNumber) {
          // Check if new quantity exceeds stock
          if (quantity > item.stock) {
            alert(`Only ${item.stock} available in stock.`);
            return item; // Keep current quantity
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price) || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
