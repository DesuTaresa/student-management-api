const mongoose = require('mongoose');

/** Custom error carrying an explicit HTTP status code. */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

/** Fail fast with 503 if MongoDB is disconnected during runtime. */
const requireDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new AppError(
        'Database connection is unavailable. Please try again later.',
        503
      )
    );
  }
  next();
};

/** Reject malformed MongoDB ObjectIds before hitting controllers. */
const validateObjectId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('Invalid student ID format', 400));
  }
  next();
};

/** Catch requests to undefined routes and forward a 404 error. */
const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/** Centralized Express error-handling middleware. */
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';
  let errors;

  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON format in request body';
  }
  // Invalid Mongoose type cast (e.g., invalid _id or bad field type on update)
  else if (err.name === 'CastError') {
    statusCode = 400;
    message =
      err.path === '_id'
        ? 'Invalid student ID format'
        : `Invalid value for ${err.path}`;
  }
  // Mongoose schema validation errors
  else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) =>
      item.name === 'CastError'
        ? `Invalid value for ${item.path}`
        : item.message
    );
  }
  // MongoDB duplicate key error (e.g., email already exists)
  else if ((err.code || err.cause?.code) === 11000) {
    statusCode = 409;
    const keyValue = err.keyValue || err.cause?.keyValue || {};
    const field = Object.keys(keyValue)[0] || 'field';
    message = `A student with that ${field} already exists`;
  }
  // Database connectivity or timeout errors
  else if (
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoServerSelectionError' ||
    err.name === 'MongooseServerSelectionError' ||
    (typeof err.message === 'string' &&
      err.message.includes('buffering timed out'))
  ) {
    statusCode = 503;
    message = 'Database connection error. Please try again later.';
  }

  if (statusCode === 503 && process.env.NODE_ENV !== 'test') {
    console.error(`Database unavailable: ${message}`);
  } else if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('Server error:', err);
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = {
  AppError,
  requireDbConnection,
  validateObjectId,
  notFound,
  errorHandler,
};
