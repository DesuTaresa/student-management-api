const Student = require('../models/Student');
const { AppError } = require('../middleware/errorMiddleware');

const ALLOWED_STUDENT_FIELDS = [
  'fullName',
  'email',
  'age',
  'course',
  'enrollmentDate',
];

/** Extract only allowed student fields from a request payload. */
const pickStudentFields = (body) => {
  const source =
    body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const data = {};

  for (const field of ALLOWED_STUDENT_FIELDS) {
    if (source[field] !== undefined) {
      data[field] = source[field];
    }
  }

  return data;
};

/** Ensure a queried student exists or forward a 404 error. */
const ensureStudentFound = (student) => {
  if (!student) {
    throw new AppError('Student not found', 404);
  }
  return student;
};

// @desc    Create a new student
// @route   POST /api/students
const createStudent = async (req, res, next) => {
  try {
    const studentData = pickStudentFields(req.body);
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

// @desc    Get a single student by ID
// @route   GET /api/students/:id
const getStudentById = async (req, res, next) => {
  try {
    const student = ensureStudentFound(await Student.findById(req.params.id));

    res.status(200).json({
      success: true,
      message: 'Student retrieved successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing student by ID
// @route   PUT /api/students/:id
const updateStudent = async (req, res, next) => {
  try {
    const updates = pickStudentFields(req.body);

    if (Object.keys(updates).length === 0) {
      throw new AppError(
        'Please provide at least one valid student field to update',
        400
      );
    }

    const student = ensureStudentFound(
      await Student.findByIdAndUpdate(req.params.id, updates, {
        returnDocument: 'after',
        runValidators: true,
      })
    );

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student by ID
// @route   DELETE /api/students/:id
const deleteStudent = async (req, res, next) => {
  try {
    const student = ensureStudentFound(
      await Student.findByIdAndDelete(req.params.id)
    );

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
