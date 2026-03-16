import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { CartProvider, useCart } from './CartContext';
import { AdminProvider } from './admin/AdminContext';
import AdminRoute from './admin/AdminRoute';
import AdminLayout from './admin/AdminLayout';
import AdminLogin from './admin/AdminLogin';
import AdminInventory from './admin/AdminInventory';
import Cart from './Cart';
import Checkout from './Checkout';
import OrderConfirmation from './OrderConfirmation';
import './App.css';

const API_URL = 'http://localhost:8000';

function PartsListing() {
  const [parts, setParts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeBrand, setActiveBrand] = useState(null);
  const [stats, setStats] = useState(null);
  const { addToCart } = useCart();

  // Fetch brands
  useEffect(() => {
    fetch(`${API_URL}/api/brands`)
      .then(res => res.json())
      .then(data => setBrands(data))
      .catch(err => console.error('Error fetching brands:', err));
  }, []);

  // Fetch stats
  useEffect(() => {
    fetch(`${API_URL}/api/stats`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error('Error fetching stats:', err));
  }, []);

  // Fetch parts
  useEffect(() => {
    setLoading(true);
    
    let url = `${API_URL}/api/parts?page_size=100`;
    
    if (activeBrand) {
      url += `&brand_id=${activeBrand}`;
    }
    
    if (search) {
      url = `${API_URL}/api/parts/search?q=${encodeURIComponent(search)}&page_size=100`;
      if (activeBrand) {
        url += `&brand_id=${activeBrand}`;
      }
    }
    
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setParts(data.parts);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching parts:', err);
        setLoading(false);
      });
  }, [search, activeBrand]);

  const getStockStatus = (qty) => {
    if (qty === 0) return { className: 'out-of-stock', text: 'Out of Stock' };
    if (qty <= 3) return { className: 'low-stock', text: `Low (${qty})` };
    return { className: 'in-stock', text: `In Stock (${qty})` };
  };

  const handleAddToCart = (part) => {
    addToCart({
      part_number: part.sku || `part-${part.id}`,
      description: part.description,
      manufacturer: part.brand_name,
      price: part.price,
      stock: part.quantity, // Include stock level
      image_url: null // Can add later
    });
    // Show a quick confirmation
    alert(`Added "${part.description}" to cart!`);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2 className="page-title">Marine Parts Catalog</h2>
        {stats && (
          <p className="page-subtitle">
            {stats.total_parts} parts | {stats.in_stock} in stock | {stats.brands} brands
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="controls">
        {/* Search */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by part name, SKU, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
          />
          <span className="search-icon">🔍</span>
        </div>

        {/* Brand Filters */}
        <div className="filters">
          <button
            className={`filter-btn ${!activeBrand ? 'active' : ''}`}
            onClick={() => setActiveBrand(null)}
          >
            All Brands
          </button>
          {brands.map(brand => (
            <button
              key={brand.id}
              className={`filter-btn ${activeBrand === brand.id ? 'active' : ''}`}
              onClick={() => setActiveBrand(brand.id)}
            >
              {brand.name}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="stats">
          <span>{parts.length} parts found</span>
        </div>
      </div>

      {/* Parts Grid */}
      {loading ? (
        <div className="loading">Loading parts...</div>
      ) : parts.length === 0 ? (
        <div className="no-results">
          <h3>No parts found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="parts-grid">
          {parts.map(part => {
            const stock = getStockStatus(part.quantity);
            return (
              <div key={part.id} className="part-card">
                <div className="part-header">
                  <div className="part-name">{part.description}</div>
                  <span className={`stock-badge ${stock.className}`}>
                    {stock.text}
                  </span>
                </div>
                <div className="part-sku">
                  SKU: {part.sku || 'N/A'} | {part.brand_name}
                </div>
                <div className="part-description">
                  {part.brand_name} Marine Part
                </div>
                <div className="part-footer">
                  <div className="part-price">${part.price.toFixed(2)}</div>
                  <button
                    className="add-to-cart-btn"
                    disabled={part.quantity === 0}
                    onClick={() => handleAddToCart(part)}
                  >
                    {part.quantity === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AppContent() {
  const { getCartCount } = useCart();

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">🚢 Longitude Marine</Link>
          <nav className="header-nav">
            <a href="tel:+15866018677">📞 (586) 601-8677</a>
            <a href="mailto:info@longitudemarine.com">✉️ Email</a>
            <Link to="/cart" className="cart-link">
              🛒 Cart ({getCartCount()})
            </Link>
          </nav>
        </div>
      </header>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<PartsListing />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="*" element={<PartsListing />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <CartProvider>
        <AdminProvider>
          <Routes>
            {/* Admin routes - no customer header */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminInventory />} />
            </Route>
            {/* Customer routes - with customer header */}
            <Route path="/*" element={<AppContent />} />
          </Routes>
        </AdminProvider>
      </CartProvider>
    </Router>
  );
}

export default App;
