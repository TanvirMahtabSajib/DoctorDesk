// backend/controllers/specialtyController.js
import pool from "../config/postgres.js";

export const listSpecialties = async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT id, name FROM specialty ORDER BY name`);
    res.json({ specialties: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load specialties" });
  }
};