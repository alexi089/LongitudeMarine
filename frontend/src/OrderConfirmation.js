import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './OrderConfirmation.css';

function OrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { paymentIntent, customerEmail, customerName } = location.state || {};

  if (!paymentIntent) {
    return (
      <div className="confirmation-container">
        <div className="confirmation-error">
          <h2>No order found</h2>
          <p>Please make sure you completed the checkout process.</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const orderAmount = (paymentIntent.amount / 100).toFixed(2);

  return (
    <div className="confirmation-container">
      <div className="confirmation-card">
        <div className="success-icon">✓</div>
        
        <h1>Order Confirmed!</h1>
        <p className="success-message">
          Thank you for your order, {customerName}!
        </p>

        <div className="order-details">
          <div className="detail-row">
            <span className="label">Order ID:</span>
            <span className="value">{paymentIntent.id}</span>
          </div>
          <div className="detail-row">
            <span className="label">Amount Paid:</span>
            <span className="value amount">${orderAmount}</span>
          </div>
          <div className="detail-row">
            <span className="label">Email:</span>
            <span className="value">{customerEmail}</span>
          </div>
          <div className="detail-row">
            <span className="label">Status:</span>
            <span className="value status-success">Paid</span>
          </div>
        </div>

        <div className="confirmation-message">
          <h3>What's Next?</h3>
          <ul>
            <li>A confirmation email has been sent to <strong>{customerEmail}</strong></li>
            <li>We'll process your order within 1-2 business days</li>
            <li>You'll receive a shipping notification with tracking info</li>
            <li>Questions? Contact us at (586) 601-8677</li>
          </ul>
        </div>

        <div className="confirmation-actions">
          <button onClick={() => navigate('/')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
