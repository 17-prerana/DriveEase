import React from 'react';
import { ArrowUpRight, Fuel, Gauge, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { carImage, formatCurrency } from '../utils';

export default function CarCard({ car, showAdminActions = false, onDelete }) {
  return <article className="car-card">
    <div className="car-image-wrap"><img src={carImage(car)} alt={`${car.brand} ${car.model}`} /><span className={`availability ${car.availability ? 'available' : 'unavailable'}`}>{car.availability ? 'Available' : 'Unavailable'}</span></div>
    <div className="car-card-body">
      <div className="eyebrow">{car.brand} · {car.year}</div><h3>{car.model}</h3>
      <div className="spec-row"><span><Users size={15} /> {car.seats} seats</span><span><Fuel size={15} /> {car.fuelType}</span><span><Gauge size={15} /> {car.transmission}</span></div>
      <div className="card-footer"><div><small>From</small><strong>{formatCurrency(car.pricePerDay)}<em>/day</em></strong></div><div className="card-actions"><Link className="icon-link" to={`/cars/${car._id}`} aria-label="View car details"><ArrowUpRight size={19} /></Link>{showAdminActions ? <button className="text-button danger-text" onClick={() => onDelete(car)}>Delete</button> : car.availability && <Link className="button button-small" to={`/bookings/new?car=${car._id}`}>Book now</Link>}</div></div>
    </div>
  </article>;
}
