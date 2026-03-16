import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdmin } from './AdminContext';

export default function AdminRoute({ children }) {
  const { token, logout, isAuthenticated } = useAdmin();
  const [verified, setVerified] = useState(null); // null=loading, true/false=result

  useEffect(() => {
    if (!isAuthenticated) {
      setVerified(false);
      return;
    }
    fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/admin/verify`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.ok) {
          setVerified(true);
        } else {
          logout();
          setVerified(false);
        }
      })
      .catch(() => {
        logout();
        setVerified(false);
      });
  }, [token, isAuthenticated, logout]);

  if (verified === null) {
    return <div className="admin-loading">Verifying...</div>;
  }

  if (!verified) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
