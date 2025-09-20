// doctor_chamberController.js
import pool from '../config/postgres.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

// Configure Cloudinary with correct environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,  // ensure this matches your env var
});

// Helpers to find a doctor or chamber by email
const findDoctorByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM doctor WHERE email = $1;', [email]);
  return result.rows[0];
};

export const findChamberByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM chamber WHERE email = $1;', [email]);
  return result.rows[0];
};

// Doctor login – returns doctor info and token
export const login_doctor = async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await findDoctorByEmail(email);
   
    if (!doctor) {
      return res.status(400).json({ success: false, message: 'Doctor not found' });
    }

    // Secure password check
    const passwordMatch = password === doctor.password;
    
    if (!passwordMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // 1) Load all specializations (with degree & institution)
    const specResult = await pool.query(
      `SELECT s.id, s.name AS specialization, ds.degree, ds.institution
       FROM doctor_specialization ds
       JOIN specialty s ON s.id = ds.specialty_id
       WHERE ds.doctor_id = $1;`,
      [doctor.id]
    );
    const specializations = specResult.rows.map(r => ({
      id: r.id,
      name: r.specialization,
      degree: r.degree,
      institution: r.institution,
    }));

    // 1b) Load all chambers this doctor is assigned to
    const chambersRes = await pool.query(
      `SELECT c.id, c.name, c.address, dc.room_no
       FROM doctor_chamber dc
       JOIN chamber c ON c.id = dc.chamber_id
       WHERE dc.doctor_id = $1;`,
      [doctor.id]
    );
    const chambers = chambersRes.rows.map(r => ({
      id: r.id,
      name: r.name,
      address: r.address,
      room_no: r.room_no,
    }));

    // 2) Compute stats: last‑month appointments & total distinct patients
    const statsRes = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE booked_at >= NOW() - INTERVAL '1 month') AS last_month_appointments,
         COUNT(DISTINCT user_id)                                AS total_patients
       FROM appointment
       WHERE doctor_id = $1;`,
      [doctor.id]
    );
    const stats = statsRes.rows[0];

    // 3) Issue JWT
    const token = jwt.sign(
      { id: doctor.id, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 4) Build response object
    const { password: _, ...doctorResponse } = doctor;
    doctorResponse.specializations = specializations;
    doctorResponse.chambers = chambers;
    doctorResponse.stats = {
      lastMonthAppointments: parseInt(stats.last_month_appointments, 10),
      totalPatients:        parseInt(stats.total_patients, 10),
    };

    res.status(200).json({
      success: true,
      message: 'Login successful',
      doctor: doctorResponse,
      token,
    });
  } catch (err) {
    console.error('doctor login error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Chamber login – returns chamber info and its doctors (with timeslots)
export const login_chamber = async (req, res) => {
  try {
    const { email, password } = req.body;
    const chamber = await findChamberByEmail(email);
    if (!chamber) {
      return res.status(400).json({ success: false, message: 'Chamber not found' });
    }
    // Secure password check
    const passwordMatch = password === chamber.password;
    if (!passwordMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Gather each doctor with their timeslots for this chamber
    const doctors = await pool.query(
      `SELECT d.id, d.first_name, d.last_name, d.phone, d.email, d.image_url, d.availability, d.fees, dc.room_no,
        COALESCE(
          json_agg(
            json_build_object(
              'id', t.id,
              'chamberId', t.chamber_id,
              'dayOfWeek', t.day_of_week,
              'startTime', t.start_time,
              'endTime', t.end_time,
              'capacity', t.capacity,
              'isAvailable', t.is_available
            )
          ) FILTER (WHERE t.id IS NOT NULL),
          '[]'
        ) AS timeslots
       FROM doctor d
       JOIN doctor_chamber dc ON dc.doctor_id = d.id
       LEFT JOIN timeslot t ON t.doctor_id = d.id AND t.chamber_id = dc.chamber_id
       WHERE dc.chamber_id = $1
       GROUP BY d.id, dc.room_no;`,
      [chamber.id]
    );

    const token = jwt.sign({ id: chamber.id, role: 'chamber' }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    const { password: pw, ...chamberResponse } = chamber;
    res.status(200).json({
      success: true,
      message: 'Login successful',
      chamber: { ...chamberResponse, doctors: doctors.rows },
      token
    });
  } catch (err) {
    console.error('chamber login error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Add a prescription for an appointment
// Protect this route with doctor authentication in the router
export const addPrescription = async (req, res) => {
  try {
    const doctorId = req.params.id; // use authenticated doctor ID from middleware
    const { appointmentId, diagnosis, notes, duration, drugs } = req.body;

    const apptResult = await pool.query(
      'SELECT * FROM appointment WHERE id = $1 AND doctor_id = $2;',
      [appointmentId, doctorId]
    );
    if (!apptResult.rows.length) {
      return res.status(403).json({ success: false, message: 'Unauthorized appointment' });
    }
    const appointment = apptResult.rows[0];

    const medRecResult = await pool.query(
      'INSERT INTO medical_record (appointment_id, doctor_id, user_id, visit_date, diagnosis, notes) VALUES ($1, $2, $3, NOW(), $4, $5) RETURNING *;',
      [appointment.id, doctorId, appointment.user_id, diagnosis || null, notes || null]
    );
    const medicalRecord = medRecResult.rows[0];

    const prescResult = await pool.query(
      'INSERT INTO prescription (medical_rec_id, duration) VALUES ($1, $2) RETURNING *;',
      [medicalRecord.id, duration || null]
    );
    const prescription = prescResult.rows[0];

    if (Array.isArray(drugs)) {
      for (const drug of drugs) {
        const { drugId, quantity, notes: drugNotes } = drug;
        await pool.query(
          'INSERT INTO prescription_drug (prescription_id, drug_id, quantity, notes) VALUES ($1, $2, $3, $4);',
          [prescription.id, drugId, quantity, drugNotes || null]
        );
      }
    }
    res.status(201).json({ success: true, message: 'Prescription created', medicalRecord, prescription });
  } catch (err) {
    console.error('addPrescription error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Confirm and cancel appointment handlers
export const confirmAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const appt = await pool.query('SELECT * FROM appointment WHERE id = $1;', [appointmentId]);
    if (!appt.rows.length) {
      return res.status(403).json({ success: false, message: 'Unauthorized appointment' });
    }
    await pool.query('UPDATE appointment SET status = $1 WHERE id = $2;', ['confirmed', appointmentId]);
    res.json({ success: true, message: 'Appointment confirmed' });
  } catch (err) {
    console.error('confirmAppointment error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const cancelAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const appt = await pool.query('SELECT * FROM appointment WHERE id = $1;', [appointmentId]);
    if (!appt.rows.length) {
      return res.status(403).json({ success: false, message: 'Unauthorized appointment' });
    }
    await pool.query('UPDATE appointment SET status = $1 WHERE id = $2;', ['cancelled', appointmentId]);
    res.json({ success: true, message: 'Appointment cancelled' });
  } catch (err) {
    console.error('cancelAppointment error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update doctor's profile
export const updateDoctorProfile = async (req, res) => {
  try {
    const doctorId = req.userId; // use authenticated doctor ID
    const { first_name, last_name, phone, fees, degree, specialty_id, institution } = req.body;

    let imageUrl;
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: 'doctors' });
      imageUrl = result.secure_url;
      fs.unlinkSync(req.file.path); // delete local file after upload
    }

    const updateQuery = `
      UPDATE doctor
      SET first_name = COALESCE($1, first_name),
          last_name  = COALESCE($2, last_name),
          phone      = COALESCE($3, phone),
          fees       = COALESCE($4, fees),
          image_url  = COALESCE($5, image_url)
      WHERE id = $6
      RETURNING *;
    `;
    const doctorResult = await pool.query(updateQuery, [
      first_name,
      last_name,
      phone,
      fees,
      imageUrl,
      doctorId,
    ]);

    if (specialty_id || degree || institution) {
      const specCheck = await pool.query(
        'SELECT * FROM doctor_specialization WHERE doctor_id = $1;',
        [doctorId]
      );
      if (specCheck.rows.length) {
        await pool.query(
          `UPDATE doctor_specialization 
           SET specialty_id = COALESCE($1, specialty_id),
               degree       = COALESCE($2, degree),
               institution  = COALESCE($3, institution)
           WHERE doctor_id = $4;`,
          [specialty_id, degree, institution, doctorId]
        );
      } else {
        await pool.query(
          'INSERT INTO doctor_specialization (doctor_id, specialty_id, degree, institution) VALUES ($1, $2, $3, $4);',
          [doctorId, specialty_id || null, degree || null, institution || null]
        );
      }
    }
    res.json({ success: true, message: 'Profile updated', doctor: doctorResult.rows[0] });
  } catch (err) {
    console.error('updateDoctorProfile error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get all doctors (for chamber to select from when adding)
export const getAllDoctorsGlobal = async (req, res) => {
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
         ) AS specializations
       FROM doctor d
       LEFT JOIN doctor_specialization ds ON d.id = ds.doctor_id
       LEFT JOIN specialty s ON ds.specialty_id = s.id
       GROUP BY d.id
       ORDER BY d.first_name, d.last_name`
    );
    return res.json({ success: true, doctors: result.rows });
  } catch (error) {
    console.error('Error fetching all doctors:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch doctors.' });
  }
};


// Add doctor to chamber (chamber can add existing doctors)
export const addDoctorToChamber = async (req, res) => {
  try {
    const { doctor_id, chamber_id, room_no } = req.body;
    if (!doctor_id || !chamber_id || !room_no) {
      return res.status(400).json({ 
        success: false, 
        message: 'Doctor ID, chamber ID, and room number are required.' 
      });
    }

    // Ensure the doctor exists
    const doctorExists = await pool.query(
      'SELECT id FROM doctor WHERE id = $1',
      [doctor_id]
    );
    if (doctorExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist.' });
    }

    // Ensure the chamber exists
    const chamberExists = await pool.query(
      'SELECT id FROM chamber WHERE id = $1',
      [chamber_id]
    );
    if (chamberExists.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Chamber does not exist.' });
    }

    // Prevent duplicate assignment
    const existing = await pool.query(
      'SELECT 1 FROM doctor_chamber WHERE doctor_id = $1 AND chamber_id = $2',
      [doctor_id, chamber_id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ 
        success: false, 
        message: 'Doctor is already assigned to this chamber.' 
      });
    }

    // Insert and then fetch the full doctor row
    await pool.query(
      'INSERT INTO doctor_chamber (doctor_id, chamber_id, room_no) VALUES ($1, $2, $3)',
      [doctor_id, chamber_id, room_no.trim()]
    );

    // Now select the newly-added doctor record (join in any fields you need)
    const doctorResult = await pool.query(
      `SELECT
         d.id,
         d.first_name,
         d.last_name,
         d.phone,
         dc.room_no,
         d.availability,
         d.fees
       FROM doctor d
       JOIN doctor_chamber dc
         ON dc.doctor_id = d.id
       WHERE d.id = $1
         AND dc.chamber_id = $2`,
      [doctor_id, chamber_id]
    );

    const doctor = doctorResult.rows[0];
    return res.status(201).json({ 
      success: true,
      message: 'Doctor added to chamber successfully.',
      doctor
    });
  } catch (error) {
    console.error('Error adding doctor to chamber:', error);
    if (error.code === '23505') {
      return res.status(409).json({ 
        success: false, 
        message: 'Doctor is already assigned to this chamber.' 
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to add doctor to chamber.' 
    });
  }
};


// Update chamber doctor (chamber can update doctors assigned to them)
// controllers/doctorChamber.js
export const updateChamberDoctor = async (req, res) => {
  try {
    const {
      doctor_id,
      chamber_id,
      availability,
      fees,
      room_no
    } = req.body;

    if (!doctor_id || !chamber_id) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID and chamber ID are required.',
      });
    }

    // Ensure assignment exists
    const assignment = await pool.query(
      `SELECT 1
         FROM doctor_chamber
        WHERE doctor_id = $1
          AND chamber_id = $2`,
      [doctor_id, chamber_id]
    );
    if (assignment.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Doctor is not assigned to this chamber.',
      });
    }

    // 1) Update doctor table
    const doctorFields = [];
    const doctorValues = [];
    let idx = 1;

    if (availability !== undefined && availability !== '') {
      doctorFields.push(`availability = $${idx++}`);
      doctorValues.push(availability);
    }
    if (fees !== undefined && fees !== '') {
      doctorFields.push(`fees         = $${idx++}`);
      doctorValues.push(parseInt(fees, 10));
    }

    if (doctorFields.length > 0) {
      doctorValues.push(doctor_id);
      await pool.query(
        `UPDATE doctor
            SET ${doctorFields.join(', ')}
          WHERE id = $${idx}`,
        doctorValues
      );
    }

    // 2) Update room number in doctor_chamber
    if (room_no !== undefined && room_no !== '') {
      await pool.query(
        `UPDATE doctor_chamber
            SET room_no = $1
          WHERE doctor_id  = $2
            AND chamber_id = $3`,
        [room_no.trim(), doctor_id, chamber_id]
      );
    }

    // 3) Fetch back the full, updated row
    const { rows } = await pool.query(
      `SELECT
         d.id,
         d.first_name,
         d.last_name,
         d.phone,
         d.availability,
         d.fees,
         dc.room_no
       FROM doctor d
       JOIN doctor_chamber dc
         ON dc.doctor_id  = d.id
        AND dc.chamber_id = $2
       WHERE d.id = $1`,
      [doctor_id, chamber_id]
    );

    return res.json({
      success: true,
      message: 'Doctor information updated successfully.',
      doctor: rows[0]
    });
  } catch (error) {
    console.error('Error updating chamber doctor:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update doctor information.'
    });
  }
};


// Remove doctor from chamber (chamber can remove doctors from their chamber only)
export const removeDoctorFromChamber = async (req, res) => {
  try {
    const { doctor_id, chamber_id } = req.body;
    
    if (!doctor_id || !chamber_id) {
      return res.status(400).json({ 
        success: false, 
        message: 'Doctor ID and chamber ID are required.' 
      });
    }

    // Verify the assignment exists
    const assignment = await pool.query(
      'SELECT * FROM doctor_chamber WHERE doctor_id = $1 AND chamber_id = $2',
      [doctor_id, chamber_id]
    );
    if (assignment.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Doctor is not assigned to this chamber.' 
      });
    }

    // Remove doctor from chamber
    await pool.query(
      'DELETE FROM doctor_chamber WHERE doctor_id = $1 AND chamber_id = $2',
      [doctor_id, chamber_id]
    );

    // Also remove any timeslots for this doctor at this chamber
    await pool.query(
      'DELETE FROM timeslot WHERE doctor_id = $1 AND chamber_id = $2',
      [doctor_id, chamber_id]
    );

    res.json({ 
      success: true, 
      message: 'Doctor removed from chamber successfully.' 
    });
  } catch (error) {
    console.error('Error removing doctor from chamber:', error);
    if (error.code === '23503') {
      return res.status(409).json({ 
        success: false, 
        message: 'Cannot remove doctor due to existing appointments. Please handle appointments first.' 
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to remove doctor from chamber.' 
    });
  }
};

// Chamber statistics – counts doctors, patients, upcoming and total appointments
export const getChamberStats = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT * FROM get_chamber_stats($1);`,
      [id]
    );

    const {
      doctor_count: doctorCount,
      patient_count: patientCount,
      upcoming_count: upcomingCount,
      total_count: totalCount,
    } = result.rows[0];

    res.json({
      success: true,
      stats: { doctorCount, patientCount, upcomingCount, totalCount },
    });
  } catch (err) {
    console.error("getChamberStats error:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to retrieve chamber stats" });
  }
};

// Fetch all appointments for a doctor (protected by auth middleware)
export const fetchAppointmentsByDoctorId = async (req, res) => {
  try {
    const doctorId = req.params.id;
    const appointments = await pool.query(
      'SELECT * FROM appointment WHERE doctor_id = $1 ORDER BY appointment_date DESC;',
      [doctorId]
    );
    res.json({ success: true, appointments: appointments.rows });
  } catch (err) {
    console.error('fetchAppointmentsByDoctorId error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Fetch all drugs
export const fetchAllDrugs = async (req, res) => {
  try {
    const drugs = await pool.query('SELECT * FROM drug ORDER BY name;');
    res.json({ success: true, drugs: drugs.rows });
  } catch (err) {
    console.error('fetchAllDrugs error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};