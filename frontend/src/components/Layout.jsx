import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChevronDown, KeyRound, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function closeMenu(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const serverBase = apiBase.replace(/\/api\/?$/, '');
  const profileImage = user?.profile_image ? `${serverBase}${user.profile_image}` : null;

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">INVENTRO</div>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/suppliers">Suppliers</NavLink>
          <NavLink to="/stock">Stock Management</NavLink>
          <NavLink to="/purchase-orders">Purchase Orders</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          <NavLink to="/messages">Messages</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="account-menu" ref={menuRef}>
            <button
              className="account-menu-trigger"
              type="button"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {profileImage ? (
                <img src={profileImage} alt={`${user.name} profile`} className="header-avatar" />
              ) : (
                <span className="header-avatar default-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
              )}
              <span className="account-name">{user?.name || 'Administrator'}</span>
              <ChevronDown size={15} />
            </button>
            {menuOpen && (
              <div className="account-dropdown">
                <NavLink to="/profile" onClick={() => setMenuOpen(false)}><UserRound size={16} />My Profile</NavLink>
                <NavLink to="/profile#change-password" onClick={() => setMenuOpen(false)}><KeyRound size={16} />Change Password</NavLink>
                <button type="button" onClick={handleLogout}><LogOut size={16} />Logout</button>
              </div>
            )}
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
