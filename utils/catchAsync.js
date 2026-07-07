// Utility function that wraps an asynchronous Express route handler.
// It catches any rejected promises/errors and passes them to next(),
// which triggers the global Express error handler.
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = catchAsync;
