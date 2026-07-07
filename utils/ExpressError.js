// Custom error class that extends JS Error.
// Useful for sending custom status codes and messages in Express error handling.
class ExpressError extends Error {
  constructor(message, statusCode) {
    super();
    this.message = message;
    this.statusCode = statusCode;
  }
}

module.exports = ExpressError;
