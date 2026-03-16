import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from './CartContext';
import './Checkout.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

let stripePromise = null;
const getStripePromise = async () => {
  if (!stripePromise) {
    const response = await fetch(`${API_URL}/api/config`);
    const { publishableKey } = await response.json();
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
};

// Step 2: Payment form — receives customer info as props, shows PaymentElement
function CheckoutForm({ customerEmail, customerName, cartTotal }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError(null);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message);
        setProcessing(false);
        return;
      }

      const { error: paymentError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { receipt_email: customerEmail },
        redirect: 'if_required'
      });

      if (paymentError) {
        setError(paymentError.message);
        setProcessing(false);
      } else {
        clearCart();
        navigate('/order-confirmation', {
          state: { paymentIntent, customerEmail, customerName }
        });
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="checkout-form">
      <div className="form-section">
        <h3>Payment Details</h3>
        <PaymentElement />
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="checkout-total">
        <span>Total:</span>
        <span className="amount">${cartTotal.toFixed(2)}</span>
      </div>

      <button type="submit" disabled={!stripe || processing} className="btn-pay">
        {processing ? 'Processing...' : `Pay $${cartTotal.toFixed(2)}`}
      </button>
    </form>
  );
}

function Checkout() {
  const { cart, getCartTotal } = useCart();
  const navigate = useNavigate();

  // Step tracking
  const [step, setStep] = useState('info'); // 'info' | 'payment'
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [stripePromiseState, setStripePromiseState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cart.length === 0) { navigate('/cart'); return; }
    getStripePromise().then(setStripePromiseState);
  }, [cart, navigate]);

  async function handleInfoSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const items = cart.map(item => ({
      part_number: item.part_number,
      description: item.description,
      quantity: item.quantity,
      price: parseFloat(item.price)
    }));

    try {
      const response = await fetch(`${API_URL}/api/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, customer_email: customerEmail, customer_name: customerName })
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.detail || 'Failed to initialize payment.');
        setLoading(false);
        return;
      }
      setClientSecret(data.clientSecret);
      setStep('payment');
    } catch {
      setError('Could not connect to payment server. Please try again.');
    }
    setLoading(false);
  }

  const cartTotal = getCartTotal();

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h1>Checkout</h1>
        <p className="checkout-subtitle">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="checkout-content">
        <div className="checkout-main">

          {step === 'info' && (
            <form onSubmit={handleInfoSubmit} className="checkout-form">
              <div className="form-section">
                <h3>Contact Information</h3>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <div className="checkout-total">
                <span>Total:</span>
                <span className="amount">${cartTotal.toFixed(2)}</span>
              </div>

              <button type="submit" className="btn-pay" disabled={loading}>
                {loading ? 'Loading...' : 'Continue to Payment'}
              </button>
              <button type="button" onClick={() => navigate('/cart')} className="btn-back">
                Back to Cart
              </button>
            </form>
          )}

          {step === 'payment' && clientSecret && stripePromiseState && (
            <Elements stripe={stripePromiseState} options={{ clientSecret }}>
              <CheckoutForm
                customerEmail={customerEmail}
                customerName={customerName}
                cartTotal={cartTotal}
              />
              <button
                type="button"
                onClick={() => setStep('info')}
                className="btn-back"
                style={{ marginTop: '8px' }}
              >
                ← Back
              </button>
            </Elements>
          )}

        </div>

        <div className="checkout-sidebar">
          <h3>Order Summary</h3>
          <div className="order-items">
            {cart.map((item) => (
              <div key={item.part_number} className="order-item">
                <div className="order-item-info">
                  <p className="item-name">{item.description}</p>
                  <p className="item-qty">Qty: {item.quantity}</p>
                </div>
                <p className="item-price">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="order-total">
            <span>Total:</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
