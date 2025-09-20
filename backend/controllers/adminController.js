import pool from '../config/postgres.js';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

// -----------------------------------------------------------------------------
// Cloudinary Configuration
// -----------------------------------------------------------------------------
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

// -----------------------------------------------------------------------------
// Admin Authentication
// -----------------------------------------------------------------------------
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ email, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return res.json({ success: true, Token: token, message: 'Admin login successful!' });
  }
  res.status(401).json({ success: false, message: 'Invalid Admin Credentials' });
};

// -----------------------------------------------------------------------------
// Doctor Management
// -----------------------------------------------------------------------------

/**
 * Create a new doctor along with specializations, chambers and timeslots.
 *
 * Expected body fields:
 *  - first_name, last_name, email, phone
 *  - speciality_name, degree, institution
 *  - availability (boolean)
 *  - fees (integer)
 *  - password (string for the doctor's login password)
 *  - chambers: JSON array of existing chamber IDs
 *  - rooms:    JSON array of room numbers corresponding to each chamber
 *  - timeslots: JSON array of objects with fields:
 *        chamberId, dayOfWeek, startTime (HH:MM), endTime (HH:MM), capacity (>0)
 * A profile image must be uploaded (multipart/form-data) under the key 'file'.
 */
export const addDoctor = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      first_name,
      last_name,
      email,
      phone,
      speciality_name,
      degree,
      institution,
      fees,
      availability,
      password,
      chambers: chamberJson,
      rooms: roomJson,
      timeslots: timeslotsJson,
    } = req.body;

    if (!first_name || !last_name || !email || !phone || !speciality_name ||
        !degree || !institution || !chamberJson || !roomJson || !timeslotsJson || !password) {
      // Cleanup uploaded file if present, then rollback
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'All required doctor fields are missing or incomplete.' });
    }
    if (!validator.isEmail(email)) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid email format.' });
    }
    if (!validator.isMobilePhone(phone, 'any', { strictMode: false })) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid phone number format.' });
    }
    if (!req.file) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Doctor image is required.' });
    }
    if (fees === undefined || typeof availability === 'undefined') {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Doctor fees and availability must be provided.' });
    }

    // Check for duplicate email or phone
    const dup = await client.query('SELECT id FROM doctor WHERE email = $1 OR phone = $2', [email, phone]);
    if (dup.rows.length > 0) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(409).json({ success: false, message: 'A doctor with this email or phone number already exists.' });
    }

    // Upload image to Cloudinary
    let imageUrl;
    try {
      const uploadRes = await cloudinary.uploader.upload(req.file.path, { folder: 'doctor_profiles' });
      imageUrl = uploadRes.secure_url;
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(500).json({ success: false, message: 'Image upload failed. Please try again.' });
    }

    // Insert new doctor (including password, availability, fees)
    const doctorRes = await client.query(
      'INSERT INTO doctor (first_name, last_name, phone, email, image_url, availability, fees, password) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
      [first_name.trim(), last_name.trim(), phone.trim(), email.trim(), imageUrl, availability, parseInt(fees), password.trim()]
    );
    const doctorId = doctorRes.rows[0].id;

    // Handle specialty: find existing or create new
    let specialtyId;
    const specRes = await client.query('SELECT id FROM specialty WHERE name ILIKE $1', [speciality_name]);
    if (specRes.rows.length > 0) {
      specialtyId = specRes.rows[0].id;
    } else {
      const newSpec = await client.query('INSERT INTO specialty (name) VALUES ($1) RETURNING id', [speciality_name.trim().toUpperCase()]);
      specialtyId = newSpec.rows[0].id;
    }
    await client.query(
      'INSERT INTO doctor_specialization (doctor_id, specialty_id, degree, institution) VALUES ($1, $2, $3, $4)',
      [doctorId, specialtyId, degree.trim().toUpperCase(), institution.trim().toUpperCase()]
    );

    // Parse chambers and room numbers arrays
    let chambers;
    let rooms;
    try {
      chambers = JSON.parse(chamberJson);
      rooms = JSON.parse(roomJson);
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid chambers or rooms data. Must be valid JSON arrays.' });
    }
    if (!Array.isArray(chambers) || !Array.isArray(rooms) ||
        chambers.length !== rooms.length || chambers.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Chambers and rooms must be non-empty arrays of the same length.' });
    }
    // Insert doctor-chamber relationships
    for (let i = 0; i < chambers.length; i++) {
      const chamberId = chambers[i];
      const roomNo = rooms[i];
      const chamberExists = await client.query('SELECT id FROM chamber WHERE id = $1', [chamberId]);
      if (chamberExists.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Chamber ID ${chamberId} does not exist.` });
      }
      await client.query(
        'INSERT INTO doctor_chamber (doctor_id, chamber_id, room_no) VALUES ($1, $2, $3)',
        [doctorId, chamberId, roomNo.toString().trim()]
      );
    }

    // Parse timeslots array
    let parsedTimeslots;
    try {
      parsedTimeslots = JSON.parse(timeslotsJson);
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid timeslots JSON.' });
    }
    if (!Array.isArray(parsedTimeslots) || parsedTimeslots.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'At least one timeslot is required for the doctor.' });
    }
    const validDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    for (const slot of parsedTimeslots) {
      if (!slot.chamberId || !slot.dayOfWeek || !slot.startTime || !slot.endTime || !slot.capacity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Invalid timeslot data provided (missing fields).' });
      }
      if (isNaN(parseInt(slot.capacity)) || parseInt(slot.capacity) <= 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Timeslot capacity must be a positive integer.' });
      }
      if (!validDays.includes(slot.dayOfWeek)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Invalid day of week: ${slot.dayOfWeek}.` });
      }
      if (!/^\d{2}:\d{2}$/.test(slot.startTime) || !/^\d{2}:\d{2}$/.test(slot.endTime)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Invalid time format (HH:MM expected).' });
      }
      if (slot.startTime >= slot.endTime) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Start time must be before end time.' });
      }
      const slotChamber = await client.query('SELECT id FROM chamber WHERE id = $1', [slot.chamberId]);
      if (slotChamber.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Chamber ID ${slot.chamberId} for a timeslot does not exist.` });
      }
      await client.query(
        'INSERT INTO timeslot (doctor_id, chamber_id, day_of_week, start_time, end_time, capacity) VALUES ($1, $2, $3, $4, $5, $6)',
        [doctorId, slot.chamberId, slot.dayOfWeek, slot.startTime, slot.endTime, Number(slot.capacity)]
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({ success: true, message: 'Doctor and associated data added successfully!' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error adding doctor:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    // Handle unique constraint conflicts
    if (error.code === '23505') {
      if (error.constraint === 'doctor_email_key') {
        return res.status(409).json({ success: false, message: 'A doctor with this email already exists.' });
      }
      if (error.constraint === 'doctor_phone_key') {
        return res.status(409).json({ success: false, message: 'A doctor with this phone number already exists.' });
      }
      if (error.constraint && error.constraint.startsWith('timeslot')) {
        return res.status(409).json({ success: false, message: 'Doctor already has an overlapping timeslot at this chamber for the specified day and time.' });
      }
    }
    return res.status(500).json({ success: false, message: 'Server error adding doctor.' });
  } finally {
    client.release();
  }
};

/**
 * Retrieve all doctors including their specializations, chambers and timeslots.
 */
export const getAllDoctors = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         d.id,
         d.first_name,
         d.last_name,
         d.phone,
         d.email,
         d.image_url,
         d.availability,
         d.fees,
         COALESCE(
           json_agg(DISTINCT jsonb_build_object(
             'specialtyId', s.id,
             'specialtyName', s.name,
             'degree', ds.degree,
             'institution', ds.institution
           )) FILTER (WHERE s.id IS NOT NULL),
           '[]'
         ) AS specializations,
         COALESCE(
           json_agg(DISTINCT jsonb_build_object(
             'chamberId', c.id,
             'chamberName', c.name,
             'chamberAddress', c.address,
             'roomNo', dc.room_no
           )) FILTER (WHERE c.id IS NOT NULL),
           '[]'
         ) AS chambers,
         (
           SELECT COALESCE(json_agg(json_build_object(
             'id', t.id,
             'chamberId', t.chamber_id,
             'dayOfWeek', t.day_of_week,
             'startTime', t.start_time,
             'endTime', t.end_time,
             'capacity', t.capacity,
             'isAvailable', t.is_available
           )), '[]')
           FROM timeslot t
           WHERE t.doctor_id = d.id
         ) AS timeslots
       FROM doctor d
       LEFT JOIN doctor_specialization ds ON d.id = ds.doctor_id
       LEFT JOIN specialty s ON ds.specialty_id = s.id
       LEFT JOIN doctor_chamber dc ON d.id = dc.doctor_id
       LEFT JOIN chamber c ON dc.chamber_id = c.id
       GROUP BY d.id
       ORDER BY d.first_name, d.last_name`
    );
    return res.json({ success: true, doctors: result.rows });
  } catch (error) {
    console.error('Error fetching all doctors:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch doctors.' });
  }
};


export const updateDoctor = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      speciality_name,
      degree,
      institution,
      availability,
      fees,
      chambers: chamberJson,
      rooms: roomJson,
      timeslots: timeslotsJson,
      image_url,
      password,
    } = req.body;

    if (!name || !email || !phone || !speciality_name || !degree || !institution ||
        !chamberJson || !roomJson || !timeslotsJson) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'All required fields are missing or incomplete for update.' });
    }
    if (!validator.isEmail(email)) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid email format.' });
    }
    if (!validator.isMobilePhone(phone, 'any', { strictMode: false })) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid phone number format.' });
    }
    if (fees === undefined || typeof availability === 'undefined') {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Doctor fees and availability must be provided.' });
    }

    // Ensure doctor exists
    const docRes = await client.query('SELECT id, image_url FROM doctor WHERE id = $1', [id]);
    if (docRes.rows.length === 0) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Check for duplicate email or phone among other doctors
    const duplicateCheck = await client.query(
      'SELECT id FROM doctor WHERE (email = $1 OR phone = $2) AND id != $3',
      [email, phone, id]
    );
    if (duplicateCheck.rows.length > 0) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      await client.query('ROLLBACK');
      return res.status(409).json({ success: false, message: 'Another doctor with this email or phone already exists.' });
    }

    // Handle new image upload if provided
    let newImageUrl = image_url || docRes.rows[0].image_url;
    if (req.file) {
      try {
        const uploadRes = await cloudinary.uploader.upload(req.file.path, { folder: 'doctor_profiles' });
        newImageUrl = uploadRes.secure_url;
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Cloudinary upload error:', err);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        await client.query('ROLLBACK');
        return res.status(500).json({ success: false, message: 'Image upload failed. Please try again.' });
      }
    }

    // Split combined name into first and last
    const nameParts = name.split(' ').filter(part => part.length > 0);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || '';

    // Build dynamic update query for doctor
    const updateFields = [];
    const updateValues = [];
    let idx = 1;
    updateFields.push(`first_name = $${idx++}`); updateValues.push(firstName.trim().toUpperCase());
    updateFields.push(`last_name = $${idx++}`); updateValues.push(lastName.trim().toUpperCase());
    updateFields.push(`email = $${idx++}`); updateValues.push(email.trim());
    updateFields.push(`phone = $${idx++}`); updateValues.push(phone.trim());
    updateFields.push(`image_url = $${idx++}`); updateValues.push(newImageUrl);
    updateFields.push(`availability = $${idx++}`); updateValues.push(availability);
    updateFields.push(`fees = $${idx++}`); updateValues.push(parseInt(fees));
    if (password && password.trim() !== '') {
      updateFields.push(`password = $${idx++}`); updateValues.push(password.trim());
    }
    const idIndex = idx;
    updateValues.push(id);
    await client.query(
      `UPDATE doctor SET ${updateFields.join(', ')} WHERE id = $${idIndex}`,
      updateValues
    );

    // Update specialty
    let specialtyId;
    const specRes = await client.query('SELECT id FROM specialty WHERE name ILIKE $1', [speciality_name]);
    if (specRes.rows.length > 0) {
      specialtyId = specRes.rows[0].id;
    } else {
      const newSpec = await client.query('INSERT INTO specialty (name) VALUES ($1) RETURNING id', [speciality_name.toUpperCase()]);
      specialtyId = newSpec.rows[0].id;
    }
    await client.query('DELETE FROM doctor_specialization WHERE doctor_id = $1', [id]);
    await client.query(
      'INSERT INTO doctor_specialization (doctor_id, specialty_id, degree, institution) VALUES ($1, $2, $3, $4)',
      [id, specialtyId, degree.trim().toUpperCase(), institution.trim().toUpperCase()]
    );

    // Update chambers and rooms
    let chambers;
    let rooms;
    try {
      chambers = JSON.parse(chamberJson);
      rooms = JSON.parse(roomJson);
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid chambers or rooms data. Must be valid JSON arrays.' });
    }
    if (!Array.isArray(chambers) || !Array.isArray(rooms) ||
        chambers.length !== rooms.length || chambers.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Chambers and rooms must be non-empty arrays of the same length.' });
    }
    await client.query('DELETE FROM doctor_chamber WHERE doctor_id = $1', [id]);
    for (let i = 0; i < chambers.length; i++) {
      const chamberId = chambers[i];
      const roomNo = rooms[i];
      const chamberExists = await client.query('SELECT id FROM chamber WHERE id = $1', [chamberId]);
      if (chamberExists.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Chamber ID ${chamberId} does not exist.` });
      }
      await client.query(
        'INSERT INTO doctor_chamber (doctor_id, chamber_id, room_no) VALUES ($1, $2, $3)',
        [id, chamberId, roomNo.toString().trim()]
      );
    }

    // Update timeslots
    let parsedTimeslots;
    try {
      parsedTimeslots = JSON.parse(timeslotsJson);
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid timeslots JSON.' });
    }
    await client.query('DELETE FROM timeslot WHERE doctor_id = $1', [id]);
    if (!Array.isArray(parsedTimeslots) || parsedTimeslots.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'At least one timeslot is required for the doctor.' });
    }
    const validDays2 = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    for (const slot of parsedTimeslots) {
      if (!slot.chamberId || !slot.dayOfWeek || !slot.startTime || !slot.endTime || !slot.capacity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Invalid timeslot data provided (missing fields).' });
      }
      if (isNaN(parseInt(slot.capacity)) || parseInt(slot.capacity) <= 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Timeslot capacity must be a positive integer.' });
      }
      if (!validDays2.includes(slot.dayOfWeek)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Invalid day of week: ${slot.dayOfWeek}.` });
      }
      if (!/^\d{2}:\d{2}$/.test(slot.startTime) || !/^\d{2}:\d{2}$/.test(slot.endTime)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Invalid time format (HH:MM expected).' });
      }
      if (slot.startTime >= slot.endTime) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Start time must be before end time.' });
      }
      const slotChamber = await client.query('SELECT id FROM chamber WHERE id = $1', [slot.chamberId]);
      if (slotChamber.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Chamber ID ${slot.chamberId} for a timeslot does not exist.` });
      }
      await client.query(
        'INSERT INTO timeslot (doctor_id, chamber_id, day_of_week, start_time, end_time, capacity) VALUES ($1, $2, $3, $4, $5, $6)',
        [id, slot.chamberId, slot.dayOfWeek, slot.startTime, slot.endTime, Number(slot.capacity)]
      );
    }

    await client.query('COMMIT');
    return res.json({ success: true, message: 'Doctor and associated data updated successfully!' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating doctor:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    if (error.code === '23505') {
      if (error.constraint === 'doctor_email_key') {
        return res.status(409).json({ success: false, message: 'Another doctor with this email already exists.' });
      }
      if (error.constraint === 'doctor_phone_key') {
        return res.status(409).json({ success: false, message: 'Another doctor with this phone number already exists.' });
      }
      if (error.constraint && error.constraint.startsWith('timeslot')) {
        return res.status(409).json({ success: false, message: 'Doctor already has an overlapping timeslot at this chamber for the specified day and time.' });
      }
    }
    return res.status(500).json({ success: false, message: 'Server error updating doctor.' });
  } finally {
    client.release();
  }
};

/**
 * Delete a doctor by ID. All related data is removed automatically via cascading foreign key constraints.
 */
export const deleteDoctor = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM doctor WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }
    return res.json({ success: true, message: 'Doctor deleted successfully.' });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete doctor.' });
  }
};

// -----------------------------------------------------------------------------
// Specialty CRUD
// -----------------------------------------------------------------------------
export const listSpecialtiesAdmin = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM specialty ORDER BY name');
    return res.json({ success: true, specialties: result.rows });
  } catch (error) {
    console.error('Error listing specialties:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch specialties.' });
  }
};

export const addSpecialty = async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ success: false, message: 'Specialty name is required.' });
  }
  try {
    const result = await pool.query('INSERT INTO specialty (name) VALUES ($1) RETURNING *', [name.trim().toUpperCase()]);
    return res.status(201).json({ success: true, message: 'Specialty added successfully.', specialty: result.rows[0] });
  } catch (error) {
    console.error('Error adding specialty:', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'Specialty with this name already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to add specialty.' });
  }
};

export const updateSpecialty = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ success: false, message: 'Specialty name is required.' });
  }
  try {
    const result = await pool.query(
      'UPDATE specialty SET name = $1 WHERE id = $2 RETURNING *',
      [name.trim(), id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Specialty not found.' });
    }
    return res.json({ success: true, message: 'Specialty updated successfully.', specialty: result.rows[0] });
  } catch (error) {
    console.error('Error updating specialty:', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'Specialty with this name already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to update specialty.' });
  }
};

export const deleteSpecialty = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM specialty WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Specialty not found.' });
    }
    return res.json({ success: true, message: 'Specialty deleted successfully.' });
  } catch (error) {
    console.error('Error deleting specialty:', error);
    if (error.code === '23503') {
      return res.status(409).json({ success: false, message: 'Cannot delete specialty as it is currently assigned to doctors. Please remove associated doctors first.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to delete specialty.' });
  }
};

// -----------------------------------------------------------------------------
// Chamber CRUD
// -----------------------------------------------------------------------------
export const listChambers = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM chamber ORDER BY name');
    return res.json({ success: true, chambers: result.rows });
  } catch (error) {
    console.error('Error listing chambers:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch chambers.' });
  }
};

export const addChamber = async (req, res) => {
  const { name, address,email,password } = req.body;
  if (!name || name.trim() === '' || !address || address.trim() === '' || !password || !email.trim()) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO chamber (name, address,email,password) VALUES ($1, $2,$3,$4) RETURNING *',
      [name.trim().toUpperCase, address.trim(),email.trim(),password]
    );
    return res.status(201).json({ success: true, message: 'Chamber added successfully.', chamber: result.rows[0] });
  } catch (error) {
    console.error('Error adding chamber:', error);
    return res.status(500).json({ success: false, message: 'Failed to add chamber.' });
  }
};

export const updateChamber = async (req, res) => {
  const { id } = req.params;
  const { name,email, address } = req.body;
  if (!name || name.trim() === '' || !address || address.trim() === '' || !email.trim()) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }
  try {
    const result = await pool.query(
      'UPDATE chamber SET name = $1, address = $2,email=$4 WHERE id = $3 RETURNING *',
      [name.trim(), address.trim(), id,email.trim()]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Chamber not found.' });
    }
    return res.json({ success: true, message: 'Chamber updated successfully.', chamber: result.rows[0] });
  } catch (error) {
    console.error('Error updating chamber:', error);
    return res.status(500).json({ success: false, message: 'Failed to update chamber.' });
  }
};

export const deleteChamber = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM chamber WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Chamber not found.' });
    }
    return res.json({ success: true, message: 'Chamber deleted successfully.' });
  } catch (error) {
    console.error('Error deleting chamber:', error);
    if (error.code === '23503') {
      return res.status(409).json({ success: false, message: 'Cannot delete chamber as it is currently associated with doctors or has defined timeslots. Please remove associations first.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to delete chamber.' });
  }
};

// -----------------------------------------------------------------------------
// Timeslot CRUD
// -----------------------------------------------------------------------------
export const listTimeslots = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         t.id,
         t.doctor_id,
         t.chamber_id,
         t.day_of_week,
         t.start_time,
         t.end_time,
         t.capacity,
         t.is_available,
         d.first_name AS doctor_first_name,
         d.last_name AS doctor_last_name,
         c.name AS chamber_name,
         c.address AS chamber_address
       FROM timeslot t
       JOIN doctor d ON t.doctor_id = d.id
       JOIN chamber c ON t.chamber_id = c.id
       ORDER BY t.doctor_id, t.chamber_id,
         CASE t.day_of_week
           WHEN 'Sunday' THEN 1
           WHEN 'Monday' THEN 2
           WHEN 'Tuesday' THEN 3
           WHEN 'Wednesday' THEN 4
           WHEN 'Thursday' THEN 5
           WHEN 'Friday' THEN 6
           WHEN 'Saturday' THEN 7
         END,
         t.start_time`
    );
    return res.json({ success: true, timeslots: result.rows });
  } catch (error) {
    console.error('Error listing timeslots:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch timeslots.' });
  }
};

export const addTimeslot = async (req, res) => {
  const { doctor_id, chamber_id, day_of_week, start_time, end_time, capacity, is_available = true } = req.body;
  if (!doctor_id || !chamber_id || !day_of_week || !start_time || !end_time || !capacity) {
    return res.status(400).json({ success: false, message: 'All timeslot fields are required.' });
  }
  if (isNaN(parseInt(capacity)) || parseInt(capacity) <= 0) {
    return res.status(400).json({ success: false, message: 'Capacity must be a positive integer.' });
  }
  const validDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  if (!validDays.includes(day_of_week)) {
    return res.status(400).json({ success: false, message: `Invalid day of week: ${day_of_week}.` });
  }
  if (!/^\d{2}:\d{2}$/.test(start_time) || !/^\d{2}:\d{2}$/.test(end_time)) {
    return res.status(400).json({ success: false, message: 'Invalid time format (HH:MM expected).' });
  }
  if (start_time >= end_time) {
    return res.status(400).json({ success: false, message: 'Start time must be before end time.' });
  }
  try {
    const doctorExists = await pool.query('SELECT id FROM doctor WHERE id = $1', [doctor_id]);
    if (doctorExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist.' });
    }
    const chamberExists = await pool.query('SELECT id FROM chamber WHERE id = $1', [chamber_id]);
    if (chamberExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Chamber does not exist.' });
    }
    const result = await pool.query(
      'INSERT INTO timeslot (doctor_id, chamber_id, day_of_week, start_time, end_time, capacity, is_available) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [doctor_id, chamber_id, day_of_week, start_time, end_time, Number(capacity), is_available]
    );
    return res.status(201).json({ success: true, message: 'Timeslot added successfully.', timeslot: result.rows[0] });
  } catch (error) {
    console.error('Error adding timeslot:', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'An identical timeslot for this doctor at this chamber already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to add timeslot.' });
  }
};

export const updateTimeslot = async (req, res) => {
  const { id } = req.params;
  const { doctor_id, chamber_id, day_of_week, start_time, end_time, capacity, is_available } = req.body;
  if (!doctor_id || !chamber_id || !day_of_week || !start_time || !end_time || !capacity ||
      typeof is_available !== 'boolean') {
    return res.status(400).json({ success: false, message: 'All timeslot fields are required for update.' });
  }
  if (isNaN(parseInt(capacity)) || parseInt(capacity) <= 0) {
    return res.status(400).json({ success: false, message: 'Capacity must be a positive integer.' });
  }
  const validDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  if (!validDays.includes(day_of_week)) {
    return res.status(400).json({ success: false, message: `Invalid day of week: ${day_of_week}.` });
  }
  if (!/^\d{2}:\d{2}$/.test(start_time) || !/^\d{2}:\d{2}$/.test(end_time)) {
    return res.status(400).json({ success: false, message: 'Invalid time format (HH:MM expected).' });
  }
  if (start_time >= end_time) {
    return res.status(400).json({ success: false, message: 'Start time must be before end time.' });
  }
  try {
    const doctorExists = await pool.query('SELECT id FROM doctor WHERE id = $1', [doctor_id]);
    if (doctorExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist.' });
    }
    const chamberExists = await pool.query('SELECT id FROM chamber WHERE id = $1', [chamber_id]);
    if (chamberExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Chamber does not exist.' });
    }
    const result = await pool.query(
      'UPDATE timeslot SET doctor_id = $1, chamber_id = $2, day_of_week = $3, start_time = $4, end_time = $5, capacity = $6, is_available = $7 WHERE id = $8 RETURNING *',
      [doctor_id, chamber_id, day_of_week, start_time, end_time, Number(capacity), is_available, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Timeslot not found.' });
    }
    return res.json({ success: true, message: 'Timeslot updated successfully.', timeslot: result.rows[0] });
  } catch (error) {
    console.error('Error updating timeslot:', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'An identical timeslot for this doctor at this chamber already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to update timeslot.' });
  }
};

export const deleteTimeslot = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM timeslot WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Timeslot not found.' });
    }
    return res.json({ success: true, message: 'Timeslot deleted successfully.' });
  } catch (error) {
    console.error('Error deleting timeslot:', error);
    if (error.code === '23503') {
      return res.status(409).json({ success: false, message: 'Cannot delete timeslot as it is currently associated with appointments.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to delete timeslot.' });
  }
};

// -----------------------------------------------------------------------------
// Appointment Management
// -----------------------------------------------------------------------------
export const getAllAppointments = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         a.id,
         a.appointment_date,
         a.booked_at,
         a.status,
         a.reason,
         u.name AS user_name,
         u.phone AS user_phone,
         d.first_name AS doctor_first_name,
         d.last_name AS doctor_last_name,
         t.day_of_week,
         t.start_time,
         t.end_time,
         t.capacity,
         t.is_available,
         c.name AS chamber_name,
         c.address AS chamber_address
       FROM appointment a
       JOIN users u ON a.user_id = u.id
       JOIN doctor d ON a.doctor_id = d.id
       JOIN timeslot t ON a.timeslot_id = t.id
       JOIN chamber c ON t.chamber_id = c.id
       ORDER BY a.booked_at DESC`
    );
    return res.json({ success: true, appointments: result.rows });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch appointments.' });
  }
};

export const addAppointment = async (req, res) => {
  const { user_id, doctor_id, timeslot_id, appointment_date, reason } = req.body;
  if (!user_id || !doctor_id || !timeslot_id || !appointment_date) {
    return res.status(400).json({ success: false, message: 'User, doctor, timeslot IDs and appointment date are required.' });
  }
  try {
    const userExists = await pool.query('SELECT id FROM users WHERE id = $1', [user_id]);
    if (userExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'User does not exist.' });
    }
    const doctorExists = await pool.query('SELECT id FROM doctor WHERE id = $1', [doctor_id]);
    if (doctorExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist.' });
    }
    const timeslotRes = await pool.query('SELECT id, doctor_id FROM timeslot WHERE id = $1', [timeslot_id]);
    if (timeslotRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Timeslot does not exist.' });
    }
    if (timeslotRes.rows[0].doctor_id !== Number(doctor_id)) {
      return res.status(400).json({ success: false, message: 'Timeslot does not belong to the specified doctor.' });
    }
    const result = await pool.query(
      'INSERT INTO appointment (user_id, doctor_id, timeslot_id, appointment_date, status, reason) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [user_id, doctor_id, timeslot_id, appointment_date, 'Pending', reason || null]
    );
    return res.status(201).json({ success: true, message: 'Appointment created successfully.', appointment: result.rows[0] });
  } catch (error) {
    console.error('Error adding appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to create appointment.' });
  }
};

export const updateAppointment = async (req, res) => {
  const { id } = req.params;
  const { status, reason } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, message: 'Appointment status is required.' });
  }
  try {
    const result = await pool.query(
      'UPDATE appointment SET status = $1, reason = $2 WHERE id = $3 RETURNING *',
      [status, reason || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }
    return res.json({ success: true, message: 'Appointment updated successfully.', appointment: result.rows[0] });
  } catch (error) {
    console.error('Error updating appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to update appointment.' });
  }
};

export const deleteAppointment = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM appointment WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }
    return res.json({ success: true, message: 'Appointment deleted successfully.' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete appointment.' });
  }
};

// -----------------------------------------------------------------------------
// Medical Record Management
// -----------------------------------------------------------------------------
export const listMedicalRecords = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         mr.id,
         mr.appointment_id,
         mr.doctor_id,
         mr.user_id,
         mr.visit_date,
         mr.diagnosis,
         mr.notes,
         d.first_name AS doctor_first_name,
         d.last_name AS doctor_last_name,
         p.name AS user_name,
         a.booked_at AS appointment_booked_at
       FROM medical_record mr
       JOIN doctor d ON mr.doctor_id = d.id
       JOIN users p ON mr.user_id = p.id
       JOIN appointment a ON mr.appointment_id = a.id
       ORDER BY mr.visit_date DESC`
    );
    return res.json({ success: true, medicalRecords: result.rows });
  } catch (error) {
    console.error('Error fetching medical records:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch medical records.' });
  }
};

export const addMedicalRecord = async (req, res) => {
  const { appointment_id, doctor_id, user_id, visit_date, diagnosis, notes } = req.body;
  if (!appointment_id || !doctor_id || !user_id || !visit_date) {
    return res.status(400).json({ success: false, message: 'Appointment ID, doctor ID, user ID and visit date are required.' });
  }
  try {
    const apptRes = await pool.query('SELECT id, doctor_id, user_id FROM appointment WHERE id = $1', [appointment_id]);
    if (apptRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Appointment does not exist.' });
    }
    if (apptRes.rows[0].doctor_id !== Number(doctor_id) || apptRes.rows[0].user_id !== Number(user_id)) {
      return res.status(400).json({ success: false, message: 'Appointment does not belong to the specified doctor and user.' });
    }
    const result = await pool.query(
      'INSERT INTO medical_record (appointment_id, doctor_id, user_id, visit_date, diagnosis, notes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [appointment_id, doctor_id, user_id, visit_date, diagnosis || null, notes || null]
    );
    return res.status(201).json({ success: true, message: 'Medical record created successfully.', medicalRecord: result.rows[0] });
  } catch (error) {
    console.error('Error adding medical record:', error);
    return res.status(500).json({ success: false, message: 'Failed to create medical record.' });
  }
};

export const updateMedicalRecord = async (req, res) => {
  const { id } = req.params;
  const { appointment_id, doctor_id, user_id, visit_date, diagnosis, notes } = req.body;
  if (!appointment_id || !doctor_id || !user_id || !visit_date) {
    return res.status(400).json({ success: false, message: 'Appointment ID, doctor ID, user ID and visit date are required.' });
  }
  try {
    const apptRes = await pool.query('SELECT id, doctor_id, user_id FROM appointment WHERE id = $1', [appointment_id]);
    if (apptRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Appointment does not exist.' });
    }
    if (apptRes.rows[0].doctor_id !== Number(doctor_id) || apptRes.rows[0].user_id !== Number(user_id)) {
      return res.status(400).json({ success: false, message: 'Appointment does not belong to the specified doctor and user.' });
    }
    const result = await pool.query(
      'UPDATE medical_record SET appointment_id = $1, doctor_id = $2, user_id = $3, visit_date = $4, diagnosis = $5, notes = $6 WHERE id = $7 RETURNING *',
      [appointment_id, doctor_id, user_id, visit_date, diagnosis || null, notes || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Medical record not found.' });
    }
    return res.json({ success: true, message: 'Medical record updated successfully.', medicalRecord: result.rows[0] });
  } catch (error) {
    console.error('Error updating medical record:', error);
    return res.status(500).json({ success: false, message: 'Failed to update medical record.' });
  }
};

export const deleteMedicalRecord = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM medical_record WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Medical record not found.' });
    }
    return res.json({ success: true, message: 'Medical record deleted successfully.' });
  } catch (error) {
    console.error('Error deleting medical record:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete medical record.' });
  }
};

// -----------------------------------------------------------------------------
// Prescription Management
// -----------------------------------------------------------------------------
export const listPrescriptions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         pr.id,
         pr.medical_rec_id,
         pr.duration,
         mr.doctor_id,
         mr.user_id,
         mr.visit_date,
         d.first_name AS doctor_first_name,
         d.last_name AS doctor_last_name,
         p.name AS user_name,
         COALESCE(
           json_agg(json_build_object(
             'drugId', dr.id,
             'drugName', dr.name,
             'quantity', pd.quantity,
             'notes', pd.notes
           )) FILTER (WHERE dr.id IS NOT NULL),
           '[]'
         ) AS drugs
       FROM prescription pr
       JOIN medical_record mr ON pr.medical_rec_id = mr.id
       JOIN doctor d ON mr.doctor_id = d.id
       JOIN users p ON mr.user_id = p.id
       LEFT JOIN prescription_drug pd ON pr.id = pd.prescription_id
       LEFT JOIN drug dr ON pd.drug_id = dr.id
       GROUP BY pr.id, mr.doctor_id, mr.user_id, mr.visit_date, d.first_name, d.last_name, p.name`
    );
    return res.json({ success: true, prescriptions: result.rows });
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch prescriptions.' });
  }
};

export const addPrescription = async (req, res) => {
  const { medical_rec_id, duration, drugs } = req.body;
  if (!medical_rec_id) {
    return res.status(400).json({ success: false, message: 'Medical record ID is required.' });
  }
  try {
    const mrExists = await pool.query('SELECT id FROM medical_record WHERE id = $1', [medical_rec_id]);
    if (mrExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Medical record does not exist.' });
    }
    const result = await pool.query(
      'INSERT INTO prescription (medical_rec_id, duration) VALUES ($1, $2) RETURNING *',
      [medical_rec_id, duration || null]
    );
    const prescriptionId = result.rows[0].id;
    if (drugs) {
      let parsed;
      try {
        parsed = typeof drugs === 'string' ? JSON.parse(drugs) : drugs;
      } catch (err) {
        return res.status(400).json({ success: false, message: 'Invalid drugs JSON.' });
      }
      if (!Array.isArray(parsed)) {
        return res.status(400).json({ success: false, message: 'Drugs must be an array.' });
      }
      for (const item of parsed) {
        if (!item.drugId || !item.quantity) {
          return res.status(400).json({ success: false, message: 'Each drug entry must include drugId and quantity.' });
        }
        const drugExists = await pool.query('SELECT id FROM drug WHERE id = $1', [item.drugId]);
        if (drugExists.rows.length === 0) {
          return res.status(400).json({ success: false, message: `Drug ID ${item.drugId} does not exist.` });
        }
        await pool.query(
          'INSERT INTO prescription_drug (prescription_id, drug_id, quantity, notes) VALUES ($1, $2, $3, $4)',
          [prescriptionId, item.drugId, item.quantity.toString().trim(), item.notes || null]
        );
      }
    }
    return res.status(201).json({ success: true, message: 'Prescription created successfully.', prescription: result.rows[0] });
  } catch (error) {
    console.error('Error adding prescription:', error);
    return res.status(500).json({ success: false, message: 'Failed to create prescription.' });
  }
};

export const updatePrescription = async (req, res) => {
  const { id } = req.params;
  const { medical_rec_id, duration, drugs } = req.body;
  if (!medical_rec_id) {
    return res.status(400).json({ success: false, message: 'Medical record ID is required.' });
  }
  try {
    const mrExists = await pool.query('SELECT id FROM medical_record WHERE id = $1', [medical_rec_id]);
    if (mrExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Medical record does not exist.' });
    }
    const updateRes = await pool.query(
      'UPDATE prescription SET medical_rec_id = $1, duration = $2 WHERE id = $3 RETURNING *',
      [medical_rec_id, duration || null, id]
    );
    if (updateRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Prescription not found.' });
    }
    const prescriptionId = updateRes.rows[0].id;
    // Replace all prescription_drug entries for this prescription
    await pool.query('DELETE FROM prescription_drug WHERE prescription_id = $1', [prescriptionId]);
    if (drugs) {
      let parsed;
      try {
        parsed = typeof drugs === 'string' ? JSON.parse(drugs) : drugs;
      } catch (err) {
        return res.status(400).json({ success: false, message: 'Invalid drugs JSON.' });
      }
      if (!Array.isArray(parsed)) {
        return res.status(400).json({ success: false, message: 'Drugs must be an array.' });
      }
      for (const item of parsed) {
        if (!item.drugId || !item.quantity) {
          return res.status(400).json({ success: false, message: 'Each drug entry must include drugId and quantity.' });
        }
        const drugExists = await pool.query('SELECT id FROM drug WHERE id = $1', [item.drugId]);
        if (drugExists.rows.length === 0) {
          return res.status(400).json({ success: false, message: `Drug ID ${item.drugId} does not exist.` });
        }
        await pool.query(
          'INSERT INTO prescription_drug (prescription_id, drug_id, quantity, notes) VALUES ($1, $2, $3, $4)',
          [prescriptionId, item.drugId, item.quantity.toString().trim(), item.notes || null]
        );
      }
    }
    return res.json({ success: true, message: 'Prescription updated successfully.', prescription: updateRes.rows[0] });
  } catch (error) {
    console.error('Error updating prescription:', error);
    return res.status(500).json({ success: false, message: 'Failed to update prescription.' });
  }
};

export const deletePrescription = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM prescription WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Prescription not found.' });
    }
    return res.json({ success: true, message: 'Prescription deleted successfully.' });
  } catch (error) {
    console.error('Error deleting prescription:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete prescription.' });
  }
};

// -----------------------------------------------------------------------------
// Drug Management
// -----------------------------------------------------------------------------
export const listDrugs = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM drug ORDER BY name');
    return res.json({ success: true, drugs: result.rows });
  } catch (error) {
    console.error('Error fetching drugs:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch drugs.' });
  }
};

export const addDrug = async (req, res) => {
  const { name, description } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ success: false, message: 'Drug name is required.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO drug (name, description) VALUES ($1, $2) RETURNING *',
      [name.trim().toUpperCase(), description || null]
    );
    return res.status(201).json({ success: true, message: 'Drug added successfully.', drug: result.rows[0] });
  } catch (error) {
    console.error('Error adding drug:', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'A drug with this name already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to add drug.' });
  }
};

export const updateDrug = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ success: false, message: 'Drug name is required.' });
  }
  try {
    const result = await pool.query(
      'UPDATE drug SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name.trim(), description || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Drug not found.' });
    }
    return res.json({ success: true, message: 'Drug updated successfully.', drug: result.rows[0] });
  } catch (error) {
    console.error('Error updating drug:', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'A drug with this name already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to update drug.' });
  }
};

export const deleteDrug = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM drug WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Drug not found.' });
    }
    return res.json({ success: true, message: 'Drug deleted successfully.' });
  } catch (error) {
    console.error('Error deleting drug:', error);
    if (error.code === '23503') {
      return res.status(409).json({ success: false, message: 'Cannot delete drug because it is referenced by prescriptions.' });
    }
    return res.status(500).json({ success: false, message: 'Failed to delete drug.' });
  }
};

// -----------------------------------------------------------------------------
// Billing Management
// -----------------------------------------------------------------------------
export const listBilling = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         b.id,
         b.appointment_id,
         b.amount,
         b.billed_on,
         b.paid_on,
         p.name AS user_name,
         d.first_name AS doctor_first_name,
         d.last_name AS doctor_last_name
       FROM billing b
       JOIN appointment a ON b.appointment_id = a.id
       JOIN users p ON a.user_id = p.id
       JOIN doctor d ON a.doctor_id = d.id
       ORDER BY b.billed_on DESC`
    );
    return res.json({ success: true, billing: result.rows });
  } catch (error) {
    console.error('Error fetching billing:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch billing.' });
  }
};

export const addBilling = async (req, res) => {
  const { appointment_id, amount, billed_on, paid_on } = req.body;
  if (!appointment_id || amount === undefined) {
    return res.status(400).json({ success: false, message: 'Appointment ID and amount are required.' });
  }
  if (isNaN(parseFloat(amount)) || parseFloat(amount) < 0) {
    return res.status(400).json({ success: false, message: 'Amount must be a non-negative number.' });
  }
  try {
    const apptExists = await pool.query('SELECT id FROM appointment WHERE id = $1', [appointment_id]);
    if (apptExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Appointment does not exist.' });
    }
    const result = await pool.query(
      'INSERT INTO billing (appointment_id, amount, billed_on, paid_on) VALUES ($1, $2, $3, $4) RETURNING *',
      [appointment_id, parseFloat(amount).toFixed(2), billed_on || new Date().toISOString().split('T')[0], paid_on || null]
    );
    return res.status(201).json({ success: true, message: 'Billing record created successfully.', billing: result.rows[0] });
  } catch (error) {
    console.error('Error adding billing:', error);
    return res.status(500).json({ success: false, message: 'Failed to create billing record.' });
  }
};

export const updateBilling = async (req, res) => {
  const { id } = req.params;
  const { appointment_id, amount, billed_on, paid_on } = req.body;
  if (!appointment_id || amount === undefined) {
    return res.status(400).json({ success: false, message: 'Appointment ID and amount are required.' });
  }
  if (isNaN(parseFloat(amount)) || parseFloat(amount) < 0) {
    return res.status(400).json({ success: false, message: 'Amount must be a non-negative number.' });
  }
  try {
    const apptExists = await pool.query('SELECT id FROM appointment WHERE id = $1', [appointment_id]);
    if (apptExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Appointment does not exist.' });
    }
    const result = await pool.query(
      'UPDATE billing SET appointment_id = $1, amount = $2, billed_on = $3, paid_on = $4 WHERE id = $5 RETURNING *',
      [appointment_id, parseFloat(amount).toFixed(2), billed_on || new Date().toISOString().split('T')[0], paid_on || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Billing record not found.' });
    }
    return res.json({ success: true, message: 'Billing record updated successfully.', billing: result.rows[0] });
  } catch (error) {
    console.error('Error updating billing:', error);
    return res.status(500).json({ success: false, message: 'Failed to update billing record.' });
  }
};

export const deleteBilling = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM billing WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Billing record not found.' });
    }
    return res.json({ success: true, message: 'Billing record deleted successfully.' });
  } catch (error) {
    console.error('Error deleting billing:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete billing record.' });
  }
};

// -----------------------------------------------------------------------------
// Admin Dashboard Stats
// -----------------------------------------------------------------------------
export const getAdminStats = async (req, res) => {
  try {
    const totalDoctorsResult = await pool.query('SELECT COUNT(*) FROM doctor');
    const totalUsersResult = await pool.query('SELECT COUNT(*) FROM users');
    const totalAppointmentsResult = await pool.query('SELECT COUNT(*) FROM appointment');
    const pendingAppointmentsResult = await pool.query("SELECT COUNT(*) FROM appointment WHERE status = 'Pending'");

    return res.json({
      success: true,
      stats: {
        totalDoctors: parseInt(totalDoctorsResult.rows[0].count, 10),
        totalUsers: parseInt(totalUsersResult.rows[0].count, 10),
        totalAppointments: parseInt(totalAppointmentsResult.rows[0].count, 10),
        pendingAppointments: parseInt(pendingAppointmentsResult.rows[0].count, 10),
      },
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve admin stats.' });
  }
};
