import { useState, useEffect, useCallback } from 'react';
import { useAdmin } from './AdminContext';
import './AdminOrders.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const PAGE_SIZE = 25;

export default function AdminOrders() {
  const { token } = useAdmin();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/orders?page=${page}&page_size=${PAGE_SIZE}`, {
        headers: authHeaders
      });
      const data = await res.json();
      setOrders(data.orders);
      setTotal(data.total);
    } catch (e) {
      console.error('Failed to fetch orders', e);
    } finally {
      setLoading(false);
    }
  }, [page, token]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  async function handleExpand(order) {
    if (expandedOrder === order.id) {
      setExpandedOrder(null);
      setOrderDetail(null);
      return;
    }
    setExpandedOrder(order.id);
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    try {
      const res = await fetch(`${API}/api/admin/orders/${order.id}`, { headers: authHeaders });
      const data = await res.json();
      setOrderDetail(data);
    } catch (e) {
      console.error('Failed to fetch order detail', e);
    }
  }

  async function handleStatusChange(orderId, newStatus) {
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    setUpdatingId(orderId);
    try {
      await fetch(`${API}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus })
      });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (orderDetail && orderDetail.id === orderId) {
        setOrderDetail(prev => ({ ...prev, status: newStatus }));
      }
    } catch (e) {
      console.error('Status update failed', e);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="orders-page">
      <div className="orders-header">
        <div>
          <h1 className="orders-title">Orders</h1>
          <p className="orders-subtitle">{total} total orders</p>
        </div>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="table-loading">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="table-loading">No orders yet.</div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <>
                  <tr key={order.id} className={expandedOrder === order.id ? 'row-expanded' : ''}>
                    <td className="td-id">#{order.id}</td>
                    <td className="td-date">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td>{order.customer_name || '—'}</td>
                    <td className="td-email">{order.customer_email}</td>
                    <td className="td-amount">${order.amount.toFixed(2)}</td>
                    <td>
                      <select
                        className={`status-select status-${order.status}`}
                        value={order.status}
                        onChange={e => handleStatusChange(order.id, e.target.value)}
                        disabled={updatingId === order.id}
                      >
                        <option value="paid">Paid</option>
                        <option value="shipped">Shipped</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button className="btn-expand" onClick={() => handleExpand(order)}>
                        {expandedOrder === order.id ? 'Hide' : 'View Items'}
                      </button>
                    </td>
                  </tr>
                  {expandedOrder === order.id && orderDetail && (
                    <tr key={`detail-${order.id}`} className="row-detail">
                      <td colSpan={7}>
                        <div className="order-detail">
                          <table className="items-table">
                            <thead>
                              <tr>
                                <th>SKU</th>
                                <th>Description</th>
                                <th>Qty</th>
                                <th>Unit Price</th>
                                <th>Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {orderDetail.items.map((item, i) => (
                                <tr key={i}>
                                  <td className="td-sku">{item.part_sku || '—'}</td>
                                  <td>{item.description || '—'}</td>
                                  <td>{item.quantity}</td>
                                  <td>${item.unit_price.toFixed(2)}</td>
                                  <td>${(item.unit_price * item.quantity).toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <p className="detail-pi">Stripe PI: <code>{orderDetail.stripe_payment_intent_id}</code></p>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="page-btn">← Previous</button>
          <span className="page-info">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="page-btn">Next →</button>
        </div>
      )}
    </div>
  );
}
