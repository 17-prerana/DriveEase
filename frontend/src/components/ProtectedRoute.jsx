import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loading from './Loading';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ admin = false }) { const { user, isAuthenticated, loading } = useAuth(); const location = useLocation(); if (loading) return <Loading text="Checking your session..." />; if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />; if (admin && user?.role !== 'admin') return <Navigate to="/forbidden" replace />; return <Outlet />; }
