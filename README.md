# Healthcare Backend System with Node.js

A Node.js backend for managing healthcare data with JWT authentication, patient and doctor management.

## Features

- User registration and login with JWT authentication
- Patient management (CRUD operations)
- Doctor management (CRUD operations)
- PostgreSQL database
- Environment variables for configuration
- Input validation and error handling

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a PostgreSQL database named `healthcare_db`
4. Run the database schema: `psql -U postgres -f database/schema.sql`
5. Copy `.env` file and update with your settings
6. Start the server: `npm run dev`

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register a new user
- POST `/api/auth/login` - Login and get JWT token

### Patients (Authentication required)
- GET `/api/patients` - List all patients for the authenticated user
- POST `/api/patients` - Create a new patient
- GET `/api/patients/:id` - Retrieve a patient
- PUT `/api/patients/:id` - Update a patient
- DELETE `/api/patients/:id` - Delete a patient

### Doctors (Authentication required)
- GET `/api/doctors` - List all doctors
- POST `/api/doctors` - Create a new doctor
- GET `/api/doctors/:id` - Retrieve a doctor
- PUT `/api/doctors/:id` - Update a doctor
- DELETE `/api/doctors/:id` - Delete a doctor

## Testing the API

1. Start the server: `npm run dev`
2. Use a tool like Postman or curl to test the endpoints
3. First register a user, then login to get JWT token
4. Use the token in the Authorization header: `Bearer <token>`

## Example Requests

### Register a user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'