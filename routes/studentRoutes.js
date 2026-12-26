const express = require('express');
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const {
  requireDbConnection,
  validateObjectId,
} = require('../middleware/errorMiddleware');

const router = express.Router();

// Ensure MongoDB is connected before handling student endpoints
router.use(requireDbConnection);

// POST /api/students & GET /api/students
router.route('/').post(createStudent).get(getAllStudents);

// GET, PUT, DELETE /api/students/:id
router
  .route('/:id')
  .all(validateObjectId)
  .get(getStudentById)
  .put(updateStudent)
  .delete(deleteStudent);

module.exports = router;
