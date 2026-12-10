const transitions = {
  pending: new Set(['pending', 'confirmed', 'cancelled']),
  confirmed: new Set(['confirmed', 'completed', 'cancelled']),
  cancelled: new Set(['cancelled']),
  completed: new Set(['completed'])
};

function canTransition(current, next) {
  return Boolean(transitions[current]?.has(next));
}

module.exports = { canTransition };
