import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAdmin } from './AdminContext';
import './AdminLayout.css';

export default function AdminLayout() {
  const { logout } = useAdmin();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div className="admin-app">
      <header className="admin-header">
        <div className="admin-header-content">
          <Link to="/admin" className="admin-logo">
            Longitude <span className="admin-logo-accent">Marine</span>
          </Link>
          <nav className="admin-nav">
            <Link to="/admin">Inventory</Link>
            <Link to="/admin/orders">Orders</Link>
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-nav-store">↗ Store</a>
            <button onClick={handleLogout} className="admin-logout-btn">Logout</button>
          </nav>
        </div>
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
