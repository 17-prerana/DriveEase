function isDatabaseReady(connectionState) {
  return connectionState === 1;
}

module.exports = { isDatabaseReady };
