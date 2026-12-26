const express = require('express');
const {
  createStudent,
  getAllStudents,
} = require('../controllers/studentController');

const router = express.Router();

// POST /api/students
router.post('/', createStudent);

// GET /api/students
router.get('/', getAllStudents);

module.exports = router;
