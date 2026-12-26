# Student Management REST API

A RESTful API built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** to manage student records with full CRUD operations, schema validation, centralized error handling, and consistent JSON responses.

---

## Features

- **Full CRUD Operations**: Create, read (all and single), update, and delete student records in MongoDB.
- **Schema Validation**: Validates `fullName`, `email` (format + uniqueness), `age` (integer `16–120`), `course`, and `enrollmentDate`.
- **Centralized Error Handling**: Handles invalid ObjectIds (`400`), validation failures (`400`), malformed JSON (`400`), missing students/routes (`404`), duplicate emails (`409`), and database unavailability (`503`).
- **Environment-Based Config**: Keeps secrets and database credentials out of source code via `.env` and `dotenv`.
- **Clean Architecture**: Layered separation of concerns across `config/`, `controllers/`, `middleware/`, `models/`, and `routes/`.

---

## Tech Stack

- **Runtime**: Node.js (`v20+`)
- **Framework**: Express.js (`v5`)
- **Database & ODM**: MongoDB & Mongoose (`v9`)
- **Configuration**: `dotenv`
- **Dev Tooling**: `nodemon`

---

## Project Structure

```text
student-management-api/
├── config/
│   └── db.js                    # MongoDB connection setup and runtime listeners
├── controllers/
│   └── studentController.js     # Request handlers for all Student CRUD operations
├── middleware/
│   └── errorMiddleware.js       # AppError, ObjectId check, DB guard, 404, errorHandler
├── models/
│   └── Student.js               # Mongoose Student schema and validation rules
├── routes/
│   └── studentRoutes.js         # /api/students route definitions
├── .env.example                 # Safe environment variable template
├── .gitignore                   # Excludes node_modules/, .env, logs, and IDE files
├── package.json                 # Dependencies and npm scripts
├── package-lock.json            # Exact locked dependency versions
├── server.js                    # Express initialization, middleware, routes, startup
└── README.md                    # Documentation
```

---

## Prerequisites

- **Node.js** (v18+ or v20+ recommended) and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** cluster URI
- **Postman**, **Thunder Client**, or **cURL** for testing endpoints

---

## Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd student-management-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## Environment Variable Configuration

1. Copy the example environment file to create your own `.env` file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and configure the variables for your environment:

   | Variable | Description | Example |
   |---|---|---|
   | `PORT` | Port the Express server listens on | `5000` |
   | `NODE_ENV` | Application mode (`development` or `production`) | `development` |
   | `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/student_management` |

> **Security Note:** Never commit your `.env` file or push real database passwords/credentials to GitHub. `.gitignore` automatically ignores `.env`.

---

## Running the Server

- **Development mode** (auto-restarts on file changes using `nodemon`):
  ```bash
  npm run dev
  ```

- **Production / standard mode**:
  ```bash
  npm start
  ```

When MongoDB is running and connected, you should see:
```text
MongoDB connected: 127.0.0.1/student_management
Server running in development mode on port 5000
```

---

## Student Data Model

| Field | Type | Required | Rules / Notes |
|---|---|---|---|
| `fullName` | `String` | Yes | Trimmed, 2–100 characters |
| `email` | `String` | Yes | Unique, lowercased, trimmed, valid email format |
| `age` | `Number` | Yes | Whole integer between `16` and `120` |
| `course` | `String` | Yes | Trimmed, 2–100 characters |
| `enrollmentDate` | `Date` | Optional | Defaults to `Date.now`; rejects explicit `null` or empty values |
| `createdAt` / `updatedAt` | `Date` | Auto | Automatically managed by Mongoose `timestamps: true` |

---

## API Endpoint Documentation

Base URL: `http://localhost:5000`

| Method | Endpoint | Description | Success Code |
|---|---|---|---|
| `GET` | `/` | Health check | `200 OK` |
| `POST` | `/api/students` | Create a new student | `201 Created` |
| `GET` | `/api/students` | Get all students (newest first) | `200 OK` |
| `GET` | `/api/students/:id` | Get a single student by ID | `200 OK` |
| `PUT` | `/api/students/:id` | Update a student by ID | `200 OK` |
| `DELETE` | `/api/students/:id` | Delete a student by ID | `200 OK` |

### 1. Health Check — `GET /`

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Student Management REST API is running"
}
```

### 2. Create a Student — `POST /api/students`

**Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "fullName": "Ada Lovelace",
  "email": "ada.lovelace@example.com",
  "age": 22,
  "course": "Backend Engineering"
}
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "fullName": "Ada Lovelace",
    "email": "ada.lovelace@example.com",
    "age": 22,
    "course": "Backend Engineering",
    "_id": "665f1a9c2e8b4a12d3456789",
    "enrollmentDate": "2026-12-26T10:37:00.000Z",
    "createdAt": "2026-12-26T10:37:00.000Z",
    "updatedAt": "2026-12-26T10:37:00.000Z",
    "__v": 0
  }
}
```

**Error Responses:**
- `400 Bad Request` (validation failure):
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": [
      "Full name is required",
      "Please provide a valid email address"
    ]
  }
  ```
- `409 Conflict` (duplicate email):
  ```json
  {
    "success": false,
    "message": "A student with that email already exists"
  }
  ```

### 3. Get All Students — `GET /api/students`

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "count": 1,
  "data": [
    {
      "_id": "665f1a9c2e8b4a12d3456789",
      "fullName": "Ada Lovelace",
      "email": "ada.lovelace@example.com",
      "age": 22,
      "course": "Backend Engineering",
      "enrollmentDate": "2026-12-26T10:37:00.000Z",
      "createdAt": "2026-12-26T10:37:00.000Z",
      "updatedAt": "2026-12-26T10:37:00.000Z",
      "__v": 0
    }
  ]
}
```

### 4. Get a Student by ID — `GET /api/students/:id`

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Student retrieved successfully",
  "data": {
    "_id": "665f1a9c2e8b4a12d3456789",
    "fullName": "Ada Lovelace",
    "email": "ada.lovelace@example.com",
    "age": 22,
    "course": "Backend Engineering",
    "enrollmentDate": "2026-12-26T10:37:00.000Z",
    "createdAt": "2026-12-26T10:37:00.000Z",
    "updatedAt": "2026-12-26T10:37:00.000Z",
    "__v": 0
  }
}
```

**Error Responses:**
- `400 Bad Request` (invalid ObjectId):
  ```json
  {
    "success": false,
    "message": "Invalid student ID format"
  }
  ```
- `404 Not Found` (no matching student):
  ```json
  {
    "success": false,
    "message": "Student not found"
  }
  ```

### 5. Update a Student — `PUT /api/students/:id`

**Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "age": 23,
  "course": "Full-Stack Node.js"
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Student updated successfully",
  "data": {
    "_id": "665f1a9c2e8b4a12d3456789",
    "fullName": "Ada Lovelace",
    "email": "ada.lovelace@example.com",
    "age": 23,
    "course": "Full-Stack Node.js",
    "enrollmentDate": "2026-12-26T10:37:00.000Z",
    "createdAt": "2026-12-26T10:37:00.000Z",
    "updatedAt": "2026-12-26T10:38:15.000Z",
    "__v": 0
  }
}
```

**Error Responses:**
- `400 Bad Request` (empty update body):
  ```json
  {
    "success": false,
    "message": "Please provide at least one valid student field to update"
  }
  ```
- `400 Bad Request` (invalid ID or validation failure)
- `404 Not Found` (no matching student)

### 6. Delete a Student — `DELETE /api/students/:id`

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Student deleted successfully",
  "data": {
    "_id": "665f1a9c2e8b4a12d3456789",
    "fullName": "Ada Lovelace",
    "email": "ada.lovelace@example.com",
    "age": 23,
    "course": "Full-Stack Node.js",
    "enrollmentDate": "2026-12-26T10:37:00.000Z",
    "createdAt": "2026-12-26T10:37:00.000Z",
    "updatedAt": "2026-12-26T10:38:15.000Z",
    "__v": 0
  }
}
```

**Error Responses:**
- `400 Bad Request` (invalid ID)
- `404 Not Found` (student does not exist or already deleted)

---

## Testing Guide

### Option A: Testing with Postman
1. Start the server (`npm run dev`).
2. Create a Postman Collection with requests for:
   - `POST http://localhost:5000/api/students` (verify `201 Created` and copy `_id`)
   - `GET http://localhost:5000/api/students` (verify `200 OK` and array includes created student)
   - `GET http://localhost:5000/api/students/<id>` (verify `200 OK`)
   - `PUT http://localhost:5000/api/students/<id>` (verify `200 OK` with updated fields)
   - `DELETE http://localhost:5000/api/students/<id>` (verify `200 OK`)
   - `GET http://localhost:5000/api/students/<id>` again (verify `404 Not Found`)
3. Also verify error cases:
   - Missing required fields or invalid email/age -> `400 Bad Request`
   - Duplicate email -> `409 Conflict`
   - Malformed JSON body -> `400 Bad Request`
   - Invalid ID (`/api/students/123`) -> `400 Bad Request`
   - Unknown endpoint (`/api/unknown`) -> `404 Not Found`

### Option B: Quick Testing with cURL
```bash
# Create a student
curl -X POST http://localhost:5000/api/students \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Ada Lovelace","email":"ada@example.com","age":22,"course":"Backend Engineering"}'

# Get all students
curl http://localhost:5000/api/students

# Get one student (replace <id>)
curl http://localhost:5000/api/students/<id>

# Update a student (replace <id>)
curl -X PUT http://localhost:5000/api/students/<id> \
  -H "Content-Type: application/json" \
  -d '{"age":23,"course":"Full-Stack Node.js"}'

# Delete a student (replace <id>)
curl -X DELETE http://localhost:5000/api/students/<id>
```
