const express = require('express');
const {
  createStudent,
  getAllStudents,
  getStudentById,
} = require('../controllers/studentController');

const router = express.Router();

// POST /api/students
router.post('/', createStudent);

// GET /api/students
router.get('/', getAllStudents);

// GET /api/students/:id
router.get('/:id', getStudentById);

module.exports = router;
