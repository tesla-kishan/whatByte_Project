const pool = require('../config/database');

class Doctor {
  static async create(doctorData) {
    const { first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience, created_by } = doctorData;
    
    const query = `
      INSERT INTO doctors (first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience, created_by) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING *
    `;
    
    const values = [first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience, created_by];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll() {
    const query = 'SELECT * FROM doctors ORDER BY created_at DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id) {
    const query = 'SELECT * FROM doctors WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async update(id, doctorData) {
    const { first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience } = doctorData;
    
    const query = `
      UPDATE doctors 
      SET first_name = $1, last_name = $2, specialization = $3, contact_number = $4, 
          email = $5, address = $6, license_number = $7, years_of_experience = $8, updated_at = NOW() 
      WHERE id = $9 
      RETURNING *
    `;
    
    const values = [first_name, last_name, specialization, contact_number, email, address, license_number, years_of_experience, id];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'DELETE FROM doctors WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Doctor;