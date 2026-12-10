const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

function validDates(pickupDate, returnDate) {
  if (!dateOnlyPattern.test(pickupDate || '') || !dateOnlyPattern.test(returnDate || '')) return null;
  const pickup = new Date(`${pickupDate}T00:00:00`);
  const returned = new Date(`${returnDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (Number.isNaN(pickup.getTime()) || Number.isNaN(returned.getTime()) || returned <= pickup || pickup < today) return null;
  return { pickup, returned };
}

module.exports = { validDates };
