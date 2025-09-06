const express = require('express');
const { 
  createPatient, 
  getPatients, 
  getPatient, 
  updatePatient, 
  deletePatient 
} = require('../controllers/patientController');
const authenticate = require('../middleware/auth');
const { validatePatient } = require('../middleware/validation');

const router = express.Router();

router.use(authenticate);

router.post('/', validatePatient, createPatient);
router.get('/', getPatients);
router.get('/:id', getPatient);
router.put('/:id', validatePatient, updatePatient);
router.delete('/:id', deletePatient);

module.exports = router;