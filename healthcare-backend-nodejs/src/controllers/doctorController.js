const Doctor = require('../models/Doctor');

const createDoctor = async (req, res) => {
  try {
    const doctorData = {
      ...req.body,
      created_by: req.user.id
    };
    
    const doctor = await Doctor.create(doctorData);
    res.status(201).json({
      message: 'Doctor created successfully',
      doctor
    });
  } catch (error) {
    console.error('Create doctor error:', error);
    
    if (error.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'A doctor with this license number already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.findAll();
    res.json({
      count: doctors.length,
      doctors
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findById(id);
    
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json({ doctor });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.update(id, req.body);
    
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json({
      message: 'Doctor updated successfully',
      doctor
    });
  } catch (error) {
    console.error('Update doctor error:', error);
    
    if (error.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'A doctor with this license number already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.delete(id);
    
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctor,
  updateDoctor,
  deleteDoctor
};