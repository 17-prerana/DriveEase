import React from 'react';
import { CarFront, ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth(); const [open, setOpen] = useState(false); const navigate = useNavigate();
  const close = () => setOpen(false);
  const signOut = () => { logout(); navigate('/'); close(); };
  return <header className="site-header"><div className="container nav-inner"><Link to="/" className="brand" onClick={close}><span className="brand-mark"><CarFront size={20} /></span><span>Drive<span>Ease</span></span></Link><button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open} aria-controls="main-navigation">{open ? <X /> : <Menu />}</button><nav id="main-navigation" className={`main-nav ${open ? 'open' : ''}`}><NavLink to="/cars" onClick={close}>Browse cars</NavLink><NavLink to="/about" onClick={close}>About</NavLink><NavLink to="/contact" onClick={close}>Contact</NavLink>{isAuthenticated ? <><NavLink to={user?.role === 'admin' ? '/admin' : '/bookings'} onClick={close}>{user?.role === 'admin' ? 'Dashboard' : 'My bookings'}</NavLink><div className="user-menu"><Link to="/profile" onClick={close}><UserRound size={17} /> {user?.name?.split(' ')[0] || 'Account'} <ChevronDown size={15} /></Link><button className="text-button" onClick={signOut}><LogOut size={16} /> Logout</button></div></> : <div className="nav-cta"><Link to="/login" className="button button-ghost" onClick={close}>Log in</Link><Link to="/register" className="button button-small" onClick={close}>Get started</Link></div>}</nav></div></header>;
}
