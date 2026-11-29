
exports.httpError = (status, message) => Object.assign(new Error(message), { status });


exports.asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.notFound = (req, res) => res.status(404).json({ message: 'Route not found.' });

exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(' ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID.';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'Image must be under 2 MB.';
  } else if (err.code === 11000) {
    status = 409;
    message = 'This entry already exists.';
  }
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on the server.' : message });
};
