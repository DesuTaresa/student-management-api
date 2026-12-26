const dotenv = require('dotenv');
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables from .env into process.env
dotenv.config();

const app = express();

// Remove X-Powered-By header to avoid exposing framework fingerprinting
app.disable('x-powered-by');

// Built-in middleware to parse incoming JSON payloads (capped at 100kb)
app.use(express.json({ limit: '100kb' }));

// Health-check route to verify the server is alive
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Management REST API is running',
  });
});

// Mount student CRUD routes
app.use('/api/students', studentRoutes);

// 404 handler and centralized error-handling middleware (must be registered last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

startServer();
