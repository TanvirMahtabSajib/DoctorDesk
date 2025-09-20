// backend/controllers/doctorController.js
import pool from "../config/postgres.js";

export const getAllDoctorsWithMeta = async (req, res) => {
  try {
    const { rows } = await pool.query(`
     SELECT
  d.id,
  d.first_name,
  d.last_name,
  d.phone,
  d.email,
  d.image_url AS image,
  d.availability,
  d.fees,
  COALESCE(
    json_agg(DISTINCT ds.degree)
    FILTER (WHERE ds.degree IS NOT NULL),
    '[]'
  ) AS degrees,
  COALESCE(
    json_agg(DISTINCT jsonb_build_object('id', s.id, 'name', s.name))
    FILTER (WHERE s.id IS NOT NULL),
    '[]'
  ) AS specialties,
  COALESCE(appt.count, 0) AS appointment_count
FROM doctor d
LEFT JOIN doctor_specialization ds ON ds.doctor_id = d.id
LEFT JOIN specialty s ON s.id = ds.specialty_id
LEFT JOIN (
  SELECT doctor_id, COUNT(*) AS count
  FROM appointment
  GROUP BY doctor_id
) appt ON appt.doctor_id = d.id
GROUP BY d.id, appt.count
ORDER BY d.id`);
    res.json(rows);
  } catch (err) {
    console.error("getAllDoctorsWithMeta error:", err);
    res.status(500).json({ message: "Failed to fetch doctors" });
  }
};

export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(`
      SELECT
        d.id,
        d.first_name,
        d.last_name,
        d.phone,
        d.email,
        d.image_url AS image,
        d.availability,
        d.fees,
        COALESCE(
          json_agg(DISTINCT ds.degree)
          FILTER (WHERE ds.degree IS NOT NULL),
          '[]'
        ) AS degrees,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object('id', s.id, 'name', s.name))
          FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS specialties
      FROM doctor d
      LEFT JOIN doctor_specialization ds ON ds.doctor_id = d.id
      LEFT JOIN specialty s ON s.id = ds.specialty_id
      WHERE d.id = $1
      GROUP BY d.id;
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json({ doctor: rows[0] });
  } catch (err) {
    console.error("getDoctorById error:", err);
    res.status(500).json({ message: "Failed to fetch doctor" });
  }
};


export const getTimeslotsByDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(`
      SELECT 
        ts.*, 
        json_build_object('id', c.id, 'name', c.name, 'address', c.address) AS chamber
      FROM timeslot ts
      JOIN doctor_chamber dc ON dc.chamber_id = ts.chamber_id
      JOIN chamber c ON c.id = ts.chamber_id
      WHERE dc.doctor_id = $1
      ORDER BY ts.day_of_week, ts.start_time;
    `, [id]);

    res.json({ timeslots: rows });
  } catch (err) {
    console.error("getTimeslotsByDoctor error:", err);
    res.status(500).json({ message: "Failed to fetch timeslots" });
  }
};

