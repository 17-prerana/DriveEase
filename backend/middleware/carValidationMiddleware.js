const enums = {
  fuelType: new Set(['petrol', 'diesel', 'electric', 'hybrid', 'cng']),
  transmission: new Set(['manual', 'automatic'])
};

const requiredFields = ['brand', 'model', 'year', 'registrationNumber', 'pricePerDay', 'fuelType', 'transmission', 'seats'];

function validateCar({ partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body || {};
    if (!partial) {
      const missing = requiredFields.find((field) => body[field] === undefined || body[field] === null || body[field] === '');
      if (missing) return res.status(400).json({ success: false, message: `${missing} is required` });
    }
    for (const field of ['brand', 'model', 'registrationNumber']) {
      if (body[field] !== undefined && (typeof body[field] !== 'string' || !body[field].trim())) return res.status(400).json({ success: false, message: `${field} must be a non-empty string` });
    }
    if (body.year !== undefined && (!Number.isInteger(Number(body.year)) || Number(body.year) < 1900)) return res.status(400).json({ success: false, message: 'year must be an integer from 1900 onward' });
    if (body.pricePerDay !== undefined && (!Number.isFinite(Number(body.pricePerDay)) || Number(body.pricePerDay) < 0)) return res.status(400).json({ success: false, message: 'pricePerDay must be a non-negative number' });
    if (body.seats !== undefined && (!Number.isInteger(Number(body.seats)) || Number(body.seats) < 1)) return res.status(400).json({ success: false, message: 'seats must be a positive integer' });
    if (body.fuelType !== undefined && !enums.fuelType.has(body.fuelType)) return res.status(400).json({ success: false, message: 'fuelType is invalid' });
    if (body.transmission !== undefined && !enums.transmission.has(body.transmission)) return res.status(400).json({ success: false, message: 'transmission is invalid' });
    if (body.availability !== undefined && typeof body.availability !== 'boolean') return res.status(400).json({ success: false, message: 'availability must be a boolean' });
    if (body.image !== undefined && typeof body.image !== 'string') return res.status(400).json({ success: false, message: 'image must be a string' });
    next();
  };
}

module.exports = { validateCar };
