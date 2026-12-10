const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number, required: true, min: 1900 },
  registrationNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
  pricePerDay: { type: Number, required: true, min: 0 },
  fuelType: { type: String, enum: ['petrol', 'diesel', 'electric', 'hybrid', 'cng'], required: true },
  transmission: { type: String, enum: ['manual', 'automatic'], required: true },
  seats: { type: Number, required: true, min: 1 },
  image: { type: String, default: '' },
  availability: { type: Boolean, default: true }
}, { timestamps: true });

carSchema.index({ availability: 1, createdAt: -1 });

module.exports = mongoose.model('Car', carSchema);
