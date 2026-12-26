const Student = require('../models/Student');

// @desc    Create a new student
// @route   POST /api/students
const createStudent = async (req, res, next) => {
  try {
    const { fullName, email, age, course, enrollmentDate } = req.body || {};

    const studentData = { fullName, email, age, course };
    if (enrollmentDate !== undefined) {
      studentData.enrollmentDate = enrollmentDate;
    }

    const student = await Student.create(studentData);

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students
// @route   GET /api/students
const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Students retrieved successfully',
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
};
