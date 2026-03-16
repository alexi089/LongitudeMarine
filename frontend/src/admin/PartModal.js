import { useState, useEffect } from 'react';
import './PartModal.css';

export default function PartModal({ part, brands, onClose, onSave }) {
  const isEdit = !!part;
  const [form, setForm] = useState({
    sku: '',
    name: '',
    description: '',
    brand_id: '',
    price: '',
    cost: '',
    quantity: 0,
    min_quantity: 0,
    is_active: true
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (part) {
      setForm({
        sku: part.sku || '',
        name: part.name || '',
        description: part.description || '',
        brand_id: part.brand_id || '',
        price: part.price ?? '',
        cost: part.cost ?? '',
        quantity: part.quantity ?? 0,
        min_quantity: part.min_quantity ?? 0,
        is_active: part.is_active !== undefined ? part.is_active : true
      });
    }
  }, [part]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      ...form,
      brand_id: form.brand_id ? parseInt(form.brand_id) : null,
      price: parseFloat(form.price),
      cost: form.cost !== '' ? parseFloat(form.cost) : null,
      quantity: parseInt(form.quantity),
      min_quantity: parseInt(form.min_quantity)
    };
    const success = await onSave(payload);
    setSaving(false);
    if (!success) setError('Failed to save. Please try again.');
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Part' : 'Add New Part'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-grid">
            <div className="form-group">
              <label>SKU</label>
              <input name="sku" value={form.sku} onChange={handleChange} placeholder="e.g. 119717-77801" />
            </div>
            <div className="form-group">
              <label>Brand</label>
              <select name="brand_id" value={form.brand_id} onChange={handleChange}>
                <option value="">-- Select Brand --</option>
                {brands.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Name <span className="required">*</span></label>
            <input name="name" value={form.name} onChange={handleChange} required placeholder="Part name" />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Part description" />
          </div>

          <div className="modal-grid">
            <div className="form-group">
              <label>Price <span className="required">*</span></label>
              <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Cost</label>
              <input name="cost" type="number" step="0.01" min="0" value={form.cost} onChange={handleChange} placeholder="0.00" />
            </div>
          </div>

          <div className="modal-grid">
            <div className="form-group">
              <label>Quantity</label>
              <input name="quantity" type="number" min="0" value={form.quantity} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Min Quantity</label>
              <input name="min_quantity" type="number" min="0" value={form.min_quantity} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group form-checkbox">
            <label>
              <input name="is_active" type="checkbox" checked={form.is_active} onChange={handleChange} />
              Active (visible in store)
            </label>
          </div>

          {error && <p className="modal-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Part'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
