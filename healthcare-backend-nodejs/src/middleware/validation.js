const validateRegistration = (req, res, next) => {
  const { email, password, name } = req.body;
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name are required' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }
  
  if (!/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ error: 'Email is not valid' });
  }
  
  next();
};

const validatePatient = (req, res, next) => {
  const { first_name, last_name, date_of_birth, gender, contact_number, address } = req.body;
  
  if (!first_name || !last_name || !date_of_birth || !gender || !contact_number || !address) {
    return res.status(400).json({ error: 'All required fields must be provided' });
  }
  
  if (!['M', 'F', 'O'].includes(gender)) {
    return res.status(400).json({ error: 'Gender must be M, F, or O' });
  }
  
  if (!/^\d+$/.test(contact_number)) {
    return res.status(400).json({ error: 'Contact number should contain only digits' });
  }
  
  next();
};

const validateDoctor = (req, res, next) => {
  const { first_name, last_name, specialization, contact_number, license_number, years_of_experience } = req.body;
  
  if (!first_name || !last_name || !specialization || !contact_number || !license_number || !years_of_experience) {
    return res.status(400).json({ error: 'All required fields must be provided' });
  }
  
  if (!/^\d+$/.test(contact_number)) {
    return res.status(400).json({ error: 'Contact number should contain only digits' });
  }
  
  if (isNaN(years_of_experience) || years_of_experience < 0) {
    return res.status(400).json({ error: 'Years of experience must be a positive number' });
  }
  
  next();
};

module.exports = {
  validateRegistration,
  validatePatient,
  validateDoctor
};