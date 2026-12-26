const express = require('express');
const { createStudent } = require('../controllers/studentController');

const router = express.Router();

// POST /api/students
router.post('/', createStudent);

module.exports = router;
