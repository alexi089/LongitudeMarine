import { useState, useEffect, useCallback } from 'react';
import { useAdmin } from './AdminContext';
import PartModal from './PartModal';
import './AdminInventory.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const PAGE_SIZE = 25;

export default function AdminInventory() {
  const { token } = useAdmin();
  const [parts, setParts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalPart, setModalPart] = useState(undefined); // undefined=closed, null=create, obj=edit
  const [togglingId, setTogglingId] = useState(null);

  const fetchParts = useCallback(async () => {
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    setLoading(true);
    const params = new URLSearchParams({ page, page_size: PAGE_SIZE });
    if (search) params.append('search', search);
    if (brandFilter) params.append('brand_id', brandFilter);
    try {
      const res = await fetch(`${API}/api/admin/parts?${params}`, { headers: authHeaders });
      const data = await res.json();
      setParts(data.parts);
      setTotal(data.total);
    } catch (e) {
      console.error('Failed to fetch parts', e);
    } finally {
      setLoading(false);
    }
  }, [page, search, brandFilter, token]);

  useEffect(() => { fetchParts(); }, [fetchParts]);

  useEffect(() => {
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    fetch(`${API}/api/admin/brands`, { headers: authHeaders })
      .then(r => r.json())
      .then(setBrands)
      .catch(console.error);
  }, [token]);

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [search, brandFilter]);

  async function handleSave(formData) {
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const isEdit = modalPart && modalPart.id;
    const url = isEdit ? `${API}/api/admin/parts/${modalPart.id}` : `${API}/api/admin/parts`;
    const method = isEdit ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(formData) });
      if (!res.ok) return false;
      setModalPart(undefined);
      fetchParts();
      return true;
    } catch {
      return false;
    }
  }

  async function handleToggle(part) {
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    setTogglingId(part.id);
    try {
      const res = await fetch(`${API}/api/admin/parts/${part.id}/toggle`, {
        method: 'PATCH',
        headers: authHeaders
      });
      if (res.ok) {
        const data = await res.json();
        setParts(prev => prev.map(p => p.id === part.id ? { ...p, is_active: data.is_active } : p));
      }
    } catch (e) {
      console.error('Toggle failed', e);
    } finally {
      setTogglingId(null);
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="inventory-page">
      <div className="inventory-header">
        <div>
          <h1 className="inventory-title">Inventory</h1>
          <p className="inventory-subtitle">{total.toLocaleString()} parts total</p>
        </div>
        <button className="btn-add" onClick={() => setModalPart(null)}>+ Add Part</button>
      </div>

      <div className="inventory-filters">
        <input
          className="search-input"
          type="text"
          placeholder="Search by name, SKU, or description..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="brand-select" value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
          <option value="">All Brands</option>
          {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="table-loading">Loading...</div>
        ) : (
          <table className="parts-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name / Description</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Cost</th>
                <th>Qty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {parts.map(part => (
                <tr key={part.id} className={!part.is_active ? 'row-inactive' : ''}>
                  <td className="td-sku">{part.sku || '—'}</td>
                  <td className="td-name">
                    <span className="part-name">{part.name}</span>
                    {part.description && <span className="part-desc">{part.description}</span>}
                  </td>
                  <td>{part.brand_name || '—'}</td>
                  <td>${part.price?.toFixed(2) ?? '—'}</td>
                  <td>{part.cost ? `$${part.cost.toFixed(2)}` : '—'}</td>
                  <td className={part.quantity === 0 ? 'td-qty-zero' : ''}>
                    {part.quantity}
                  </td>
                  <td>
                    <span className={`status-badge ${part.is_active ? 'status-active' : 'status-inactive'}`}>
                      {part.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="td-actions">
                    <button className="btn-edit" onClick={() => setModalPart(part)}>Edit</button>
                    <button
                      className={`btn-toggle ${part.is_active ? 'btn-deactivate' : 'btn-activate'}`}
                      onClick={() => handleToggle(part)}
                      disabled={togglingId === part.id}
                    >
                      {part.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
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

      {modalPart !== undefined && (
        <PartModal
          part={modalPart}
          brands={brands}
          onClose={() => setModalPart(undefined)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
