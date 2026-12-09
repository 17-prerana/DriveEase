import React, { useState } from 'react';
import { BarChart3, CarFront, ClipboardList, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminErrorBoundary from '../components/AdminErrorBoundary';

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  const closeMobileNav = () => setOpen(false);

  return <div className="admin-shell">
    <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
      <div className="admin-logo"><span className="brand-mark"><CarFront size={20} /></span><span>Drive<span>Ease</span></span></div>
      <div className="admin-label">Workspace</div>
      <nav id="admin-navigation" aria-label="Admin navigation">
        <NavLink to="/admin" end onClick={closeMobileNav}><LayoutDashboard size={18} /> Dashboard</NavLink>
        <NavLink to="/admin/cars" onClick={closeMobileNav}><CarFront size={18} /> Manage cars</NavLink>
        <NavLink to="/admin/bookings" onClick={closeMobileNav}><ClipboardList size={18} /> Bookings</NavLink>
      </nav>
      <div className="sidebar-bottom"><div className="admin-user"><div className="avatar">{user?.name?.[0] || 'A'}</div><div><strong>{user?.name || 'Administrator'}</strong><small>Administrator</small></div></div><button className="sidebar-logout" onClick={signOut}><LogOut size={17} /> Sign out</button></div>
    </aside>
    <button className="admin-mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle admin navigation" aria-expanded={open} aria-controls="admin-navigation">{open ? <X /> : <Menu />}</button>
    <section className="admin-main"><div className="admin-topbar"><div><span className="admin-kicker">DriveEase admin</span><h1>Good to see you, {user?.name?.split(' ')[0] || 'Admin'}</h1></div><div className="admin-topbar-icon"><BarChart3 size={20} /></div></div><AdminErrorBoundary><Outlet /></AdminErrorBoundary></section>
  </div>;
}
