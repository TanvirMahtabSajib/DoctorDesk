// backend/routes/appointments.js
import express from "express";
import { getAppointments, createAppointment, updateAppointment } from "../controllers/appointmentController.js";

const router = express.Router();

router.get("/", getAppointments);
router.post("/", createAppointment);
router.put("/:id", updateAppointment);

export default router;

// backend/models/userModel.js
import pool from "../config/postgres.js";

export const createUser = async (userData) => {
  const { name, email, password, image, address, gender, dob, phone } = userData;
  const query = `
    INSERT INTO users (name, email, password, image, address, gender, dob, phone)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *;
  `;
  const values = [
    name,
    String(email),
    password,
    image || null,
    address || { line1: "", line2: "" },
    gender || "Not Specified",
    dob || null,
    phone || null,
  ];
  try {
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error("Error in createUser model:", error);
    throw error;
  }
};

export const findUserByEmail = async (email) => {
  const query = `SELECT * FROM users WHERE email = $1;`;
  try {
    const result = await pool.query(query, [email]);
    return result.rows[0];
  } catch (error) {
    console.error("Error in findUserByEmail model:", error);
    throw error;
  }
};

export const findUserById = async (id) => {
  const query = `SELECT * FROM users WHERE id = $1;`;
  try {
    const result = await pool.query(query, [id]);
    return result.rows[0];
  } catch (error) {
    console.error("Error in findUserById model:", error);
    throw error;
  }
};

export const updateUser = async (id, updates) => {
  const { name, email, image, address, gender, dob, phone } = updates;
  const query = `
    UPDATE users
    SET name = $1, email = $2, image = $3, address = $4, gender = $5, dob = $6, phone = $7, updated_at = CURRENT_TIMESTAMP
    WHERE id = $8
    RETURNING *;
  `;
  const values = [name, email, image, address, gender, dob, phone, id];
  try {
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      // Unique constraint violation (email already exists)
      throw new Error("Email already exists");
    }
    console.error("Error in updateUser model:", error);
    throw error;
  }
};

