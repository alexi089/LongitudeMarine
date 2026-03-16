import React from 'react';
import { useCart } from './CartContext';
import { useNavigate } from 'react-router-dom';
import './Cart.css';

function Cart() {
  const { cart, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const formatPrice = (price) => {
    const num = parseFloat(price) || 0;
    return num.toFixed(2);
  };

  const handleCheckout = () => {
    // TODO: Navigate to checkout page
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Your Cart is Empty</h2>
          <p>Add some parts to get started!</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <button onClick={clearCart} className="btn-secondary">
          Clear Cart
        </button>
      </div>

      <div className="cart-items">
        {cart.map((item) => (
          <div key={item.part_number} className="cart-item">
            <div className="cart-item-info">
              <div className="cart-item-image-wrap">
                {item.image_url
                  ? <img src={item.image_url} alt={item.description} />
                  : <span className="cart-item-placeholder">⚙</span>
                }
              </div>
              <div className="cart-item-details">
                <h3>{item.description}</h3>
                <p className="part-number">Part #: {item.part_number}</p>
                {item.manufacturer && (
                  <p className="manufacturer">{item.manufacturer}</p>
                )}
              </div>
            </div>

            <div className="cart-item-actions">
              <div className="quantity-controls">
                <button 
                  onClick={() => updateQuantity(item.part_number, item.quantity - 1)}
                  className="qty-btn"
                >
                  −
                </button>
                <input
                  type="number"
                  min="1"
                  max={item.stock || 999}
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.part_number, parseInt(e.target.value) || 1)}
                  className="qty-input"
                />
                <button 
                  onClick={() => updateQuantity(item.part_number, item.quantity + 1)}
                  className="qty-btn"
                  disabled={item.quantity >= (item.stock || 999)}
                  title={item.quantity >= item.stock ? `Max stock: ${item.stock}` : ''}
                >
                  +
                </button>
              </div>
              {item.stock && item.quantity >= item.stock && (
                <div className="stock-warning">Max stock reached</div>
              )}

              <div className="cart-item-price">
                <p className="price">${formatPrice(item.price)}</p>
                <p className="subtotal">
                  Subtotal: ${formatPrice(item.price * item.quantity)}
                </p>
              </div>

              <button
                onClick={() => removeFromCart(item.part_number)}
                className="btn-remove"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal:</span>
          <span>${formatPrice(getCartTotal())}</span>
        </div>
        <div className="summary-row">
          <span>Shipping:</span>
          <span>Calculated at checkout</span>
        </div>
        <div className="summary-row total">
          <span>Total:</span>
          <span>${formatPrice(getCartTotal())}</span>
        </div>

        <div className="cart-actions">
          <button onClick={() => navigate('/')} className="btn-secondary">
            Continue Shopping
          </button>
          <button onClick={handleCheckout} className="btn-primary">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
