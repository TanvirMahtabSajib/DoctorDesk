import pool from '../config/postgres.js'

// Get all doctors
export const getAllDoctors = async () => {
  const result = await pool.query('SELECT * FROM doctors')
  return result.rows
}

// Get doctor by ID
export const getDoctorById = async (id) => {
  const result = await pool.query('SELECT * FROM doctors WHERE id = $1', [id])
  return result.rows[0]
}

// Create a new doctor
export const createDoctor = async (doctorData) => {
  const {
    name, email, password, image, speciality,
    degree, experience, about, available, fees,
    address, date, slots_booked
  } = doctorData

  const result = await pool.query(`
    INSERT INTO doctors (
      name, email, password, image, speciality,
      degree, experience, about, available, fees,
      address, date, slots_booked
    ) VALUES (
      $1, $2, $3, $4, $5,
      $6, $7, $8, $9, $10,
      $11, $12, $13
    ) RETURNING *
  `, [
    name, email, password, image, speciality,
    degree, experience, about, available, fees,
    address, date, slots_booked
  ])

  return result.rows[0]
}
