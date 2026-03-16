import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { CartProvider, useCart } from './CartContext';
import { AdminProvider } from './admin/AdminContext';
import AdminRoute from './admin/AdminRoute';
import AdminLayout from './admin/AdminLayout';
import AdminLogin from './admin/AdminLogin';
import AdminInventory from './admin/AdminInventory';
import AdminOrders from './admin/AdminOrders';
import Cart from './Cart';
import Checkout from './Checkout';
import OrderConfirmation from './OrderConfirmation';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function useCountUp(target, duration = 1400) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    let frame = 0;
    const totalFrames = Math.round(duration / 16);
    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      // ease-out curve
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (frame >= totalFrames) { setCount(target); clearInterval(timer); }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className="toast">{t.msg}</div>
      ))}
    </div>
  );
}

function PartsListing() {
  const [parts, setParts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeBrand, setActiveBrand] = useState(null);
  const [stats, setStats] = useState(null);
  const [toasts, setToasts] = useState([]);
  const { addToCart } = useCart();

  const totalCount   = useCountUp(stats?.total_parts);
  const inStockCount = useCountUp(stats?.in_stock);
  const brandsCount  = useCountUp(stats?.brands);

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

  const showToast = (msg) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500);
  };

  const getStockStatus = (qty) => {
    if (qty === 0) return { className: 'out-of-stock', text: 'Out of Stock' };
    if (qty <= 3) return { className: 'low-stock', text: `Low Stock` };
    return { className: 'in-stock', text: 'In Stock' };
  };

  const handleAddToCart = (part) => {
    addToCart({
      part_number: part.sku || `part-${part.id}`,
      description: part.description,
      manufacturer: part.brand_name,
      price: part.price,
      stock: part.quantity,
      image_url: null
    });
    showToast(`Added to cart — ${part.description}`);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2 className="page-title">Parts Catalog</h2>
      </div>

      {stats && (
        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-number">{totalCount.toLocaleString()}</span>
            <span className="stat-label">Total Parts</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">{inStockCount.toLocaleString()}</span>
            <span className="stat-label">In Stock</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">{brandsCount}</span>
            <span className="stat-label">Brands</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by part name, SKU, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
          />
          <span className="search-icon">⌕</span>
        </div>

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

        <div className="stats">{parts.length} results</div>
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
                <div className="part-meta">
                  {part.sku && <span className="part-sku">{part.sku}</span>}
                  <span className="part-brand">{part.brand_name}</span>
                </div>
                <div className="part-footer">
                  <div className="part-price">${part.price.toFixed(2)}</div>
                  <button
                    className="add-to-cart-btn"
                    disabled={part.quantity === 0}
                    onClick={() => handleAddToCart(part)}
                  >
                    {part.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ToastContainer toasts={toasts} />
    </div>
  );
}

function AppContent() {
  const { getCartCount } = useCart();

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            Longitude <span className="logo-accent">Marine</span>
          </Link>
          <nav className="header-nav">
            <a href="tel:+15866018677">(586) 601-8677</a>
            <a href="mailto:info@longitudemarine.com">Email Us</a>
            <Link to="/cart" className="cart-link">
              Cart ({getCartCount()})
            </Link>
          </nav>
        </div>
      </header>

      <div className="info-strip">
        <div className="info-strip-inner">
          <span><span className="info-dot"></span>Saint Clair Shores, MI</span>
          <span><span className="info-dot"></span>1,900+ Marine Parts In Stock</span>
          <span><span className="info-dot"></span>Yanmar · Mercury · Mercruiser · More</span>
        </div>
      </div>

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
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminInventory />} />
              <Route path="orders" element={<AdminOrders />} />
            </Route>
            <Route path="/*" element={<AppContent />} />
          </Routes>
        </AdminProvider>
      </CartProvider>
    </Router>
  );
}

export default App;
