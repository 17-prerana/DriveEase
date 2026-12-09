import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import { Login, Register } from './pages/AuthPages';
import Cars from './pages/Cars';
import CarDetails from './pages/CarDetails';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';
import { About, Contact, Forbidden, NotFound } from './pages/StaticPages';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCars from './pages/admin/AdminCars';
import AdminBookings from './pages/admin/AdminBookings';

export default function App() { return <Routes><Route element={<MainLayout />}><Route path="/" element={<Home />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/cars" element={<Cars />} /><Route path="/cars/:id" element={<CarDetails />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /><Route path="/forbidden" element={<Forbidden />} /><Route element={<ProtectedRoute />}><Route path="/bookings" element={<MyBookings />} /><Route path="/bookings/new" element={<Booking />} /><Route path="/profile" element={<Profile />} /></Route></Route><Route element={<ProtectedRoute admin />}><Route element={<AdminLayout />}><Route path="/admin" element={<AdminDashboard />} /><Route path="/admin/cars" element={<AdminCars />} /><Route path="/admin/bookings" element={<AdminBookings />} /></Route></Route><Route path="*" element={<NotFound />} /></Routes>; }
