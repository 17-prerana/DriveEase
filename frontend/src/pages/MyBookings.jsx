import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, ChevronRight, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../services/api';
import { carImage, formatCurrency, formatDate, getErrorMessage } from '../utils';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Loading from '../components/Loading';
import Alert from '../components/Alert';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [action, setAction] = useState('');
  const { user } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await bookingsApi.mine();
      setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'We could not load your bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cancel = async (booking) => {
    if (!window.confirm('Cancel this booking?')) return;
    setAction(booking._id);
    setError('');
    try {
      await bookingsApi.cancel(booking._id);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'We could not cancel this booking.'));
    } finally {
      setAction('');
    }
  };

  return <div className="page"><div className="container">
    <div className="page-intro"><div><span className="eyebrow accent">Your journeys</span><h1>My bookings</h1><p>Keep track of every drive, all in one place.</p></div><div className="profile-mini"><div className="avatar">{user?.name?.[0] || 'U'}</div><span>{user?.name}</span></div></div>
    {loading && <Loading text="Loading your bookings..." />}
    {!loading && error && <div className="empty-state"><Alert>{error}</Alert><button className="button button-outline" onClick={load}>Try again</button></div>}
    {!loading && !error && bookings.length > 0 && <div className="booking-list">{bookings.map((booking) => <article className="booking-card" key={booking._id}><img src={carImage(booking.car)} alt="" /><div className="booking-main"><div className="booking-card-top"><div><span className="eyebrow">Booking #{booking._id.slice(-6).toUpperCase()}</span><h3>{booking.car?.brand} {booking.car?.model}</h3></div><StatusBadge status={booking.status} /></div><div className="booking-meta"><span><CalendarDays size={16} /> {formatDate(booking.pickupDate)} — {formatDate(booking.returnDate)}</span><span>{booking.totalDays} {booking.totalDays === 1 ? 'day' : 'days'}</span><strong>{formatCurrency(booking.totalAmount)}</strong></div><div className="booking-actions"><Link to={`/cars/${booking.car?._id}`} className="quiet-link">View car <ChevronRight size={16} /></Link>{booking.status !== 'completed' && booking.status !== 'cancelled' && <button className="text-button danger-text" onClick={() => cancel(booking)} disabled={action === booking._id}>{action === booking._id ? 'Cancelling...' : 'Cancel booking'}</button>}</div></div></article>)}</div>}
    {!loading && !error && bookings.length === 0 && <div className="empty-state"><RotateCcw size={28} /><h3>Your next journey starts here</h3><p>You don’t have any bookings yet.</p><Link to="/cars" className="button">Browse cars</Link></div>}
  </div></div>;
}
