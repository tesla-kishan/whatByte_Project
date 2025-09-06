const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database (for demo - replace with real database later)
let users = [];
let patients = [];
let doctors = [];
let nextId = 1;

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// 1. AUTHENTICATION APIs

// POST /api/auth/register - Register a new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    if (users.find(user => user.email === email)) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: nextId++,
      name,
      email,
      password: hashedPassword,
      createdAt: new Date()
    };

    users.push(user);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Return response (without password)
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/login - Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = users.find(user => user.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Return response
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. PATIENT MANAGEMENT APIs (Authenticated users only)

// POST /api/patients - Add a new patient
app.post('/api/patients', authenticateToken, (req, res) => {
  try {
    const { first_name, last_name, date_of_birth, gender, contact_number, address, medical_history } = req.body;

    // Validation
    if (!first_name || !last_name || !date_of_birth || !gender || !contact_number || !address) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    if (!['M', 'F', 'O'].includes(gender)) {
      return res.status(400).json({ error: 'Gender must be M, F, or O' });
    }

    // Create patient
    const patient = {
      id: nextId++,
      first_name,
      last_name,
      date_of_birth,
      gender,
      contact_number,
      address,
      medical_history: medical_history || '',
      created_by: req.user.userId,
      created_at: new Date(),
      updated_at: new Date()
    };

    patients.push(patient);

    res.status(201).json({
      message: 'Patient created successfully',
      patient
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/patients - Retrieve all patients for the authenticated user
app.get('/api/patients', authenticateToken, (req, res) => {
  try {
    const userPatients = patients.filter(patient => patient.created_by === req.user.userId);
    
    res.json({
      count: userPatients.length,
      patients: userPatients
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/patients/:id - Get a specific patient
app.get('/api/patients/:id', authenticateToken, (req, res) => {
  try {
    const patient = patients.find(p => p.id === parseInt(req.params.id) && p.created_by === req.user.userId);
    
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({ patient });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/patients/:id - Update a patient
app.put('/api/patients/:id', authenticateToken, (req, res) => {
  try {
    const patientIndex = patients.findIndex(p => p.id === parseInt(req.params.id) && p.created_by === req.user.userId);
    
    if (patientIndex === -1) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const { first_name, last_name, date_of_birth, gender, contact_number, address, medical_history } = req.body;

    // Validation
    if (!first_name || !last_name || !date_of_birth || !gender || !contact_number || !address) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    if (!['M', 'F', 'O'].includes(gender)) {
      return res.status(400).json({ error: 'Gender must be M, F, or O' });
    }

    // Update patient
    patients[patientIndex] = {
      ...patients[patientIndex],
      first_name,
      last_name,
      date_of_birth,
      gender,
      contact_number,
      address,
      medical_history: medical_history || patients[patientIndex].medical_history,
      updated_at: new Date()
    };

    res.json({
      message: 'Patient updated successfully',
      patient: patients[patientIndex]
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/patients/:id - Delete a patient
app.delete('/api/patients/:id', authenticateToken, (req, res) => {
  try {
    const patientIndex = patients.findIndex(p => p.id === parseInt(req.params.id) && p.created_by === req.user.userId);
    
    if (patientIndex === -1) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    patients.splice(patientIndex, 1);

    res.json({ message: 'Patient deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. DOCTOR MANAGEMENT APIs (Authenticated users only)

// POST /api/doctors - Add a new doctor
app.post('/api/doctors', authenticateToken, (req, res) => {
  try {
    const { first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience } = req.body;

    // Validation
    if (!first_name || !last_name || !specialization || !contact_number || !address || !license_number || !years_of_experience) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Check if license number already exists
    if (doctors.find(doctor => doctor.license_number === license_number)) {
      return res.status(400).json({ error: 'A doctor with this license number already exists' });
    }

    // Create doctor
    const doctor = {
      id: nextId++,
      first_name,
      last_name,
      specialization,
      contact_number,
      email: email || '',
      address,
      license_number,
      years_of_experience,
      created_by: req.user.userId,
      created_at: new Date(),
      updated_at: new Date()
    };

    doctors.push(doctor);

    res.status(201).json({
      message: 'Doctor created successfully',
      doctor
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/doctors - Retrieve all doctors
app.get('/api/doctors', authenticateToken, (req, res) => {
  try {
    res.json({
      count: doctors.length,
      doctors
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/doctors/:id - Get a specific doctor
app.get('/api/doctors/:id', authenticateToken, (req, res) => {
  try {
    const doctor = doctors.find(d => d.id === parseInt(req.params.id));
    
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({ doctor });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/doctors/:id - Update a doctor
app.put('/api/doctors/:id', authenticateToken, (req, res) => {
  try {
    const doctorIndex = doctors.findIndex(d => d.id === parseInt(req.params.id));
    
    if (doctorIndex === -1) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const { first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience } = req.body;

    // Validation
    if (!first_name || !last_name || !specialization || !contact_number || !address || !license_number || !years_of_experience) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Check if license number already exists (excluding current doctor)
    if (doctors.find(doctor => doctor.license_number === license_number && doctor.id !== parseInt(req.params.id))) {
      return res.status(400).json({ error: 'A doctor with this license number already exists' });
    }

    // Update doctor
    doctors[doctorIndex] = {
      ...doctors[doctorIndex],
      first_name,
      last_name,
      specialization,
      contact_number,
      email: email || doctors[doctorIndex].email,
      address,
      license_number,
      years_of_experience,
      updated_at: new Date()
    };

    res.json({
      message: 'Doctor updated successfully',
      doctor: doctors[doctorIndex]
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/doctors/:id - Delete a doctor
app.delete('/api/doctors/:id', authenticateToken, (req, res) => {
  try {
    const doctorIndex = doctors.findIndex(d => d.id === parseInt(req.params.id));
    
    if (doctorIndex === -1) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    doctors.splice(doctorIndex, 1);

    res.json({ message: 'Doctor deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ message: 'Healthcare backend is running!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Healthcare backend server running on port ${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Authentication: http://localhost:${PORT}/api/auth/`);
  console.log(`👥 Patients API: http://localhost:${PORT}/api/patients/`);
  console.log(`👨‍⚕️ Doctors API: http://localhost:${PORT}/api/doctors/`);
});