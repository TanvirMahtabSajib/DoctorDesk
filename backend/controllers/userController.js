// backend/controllers/userController.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import { createUser, findUserByEmail, updateUser as updateUserModel } from "../models/userModel.js";
import pool from "../config/postgres.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, address, gender, dob, phone } = req.body;
    const imageFile = req.file;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: "User with this email already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    let imageUrl = process.env.DEFAULT_USER_IMAGE_URL || null;
    if (imageFile) {
      try {
        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" });
        imageUrl = imageUpload.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary image upload failed:", uploadError);
        return res.status(500).json({ success: false, message: "Image upload failed. Please try again." });
      }
    }
    let parsedAddress = address;
    if (typeof address === "string") {
      try {
        parsedAddress = JSON.parse(address);
      } catch (parseError) {
        console.error("Failed to parse address JSON:", parseError);
        parsedAddress = { line1: "", line2: "" };
      }
    }
    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      image: imageUrl,
      address: parsedAddress,
      gender: gender,
      dob: dob,
      phone: phone,
    });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    const userResponse = { ...user };
    delete userResponse.password;
    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: userResponse,
      token,
    });
  } catch (err) {
    console.error("User registration error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const address = typeof req.body.address === "string" ? JSON.parse(req.body.address) : req.body.address;
    const updates = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      gender: req.body.gender,
      dob: req.body.dob,
      address,
      image: req.body.image,
    };
    if (req.file) {
      const upload = await cloudinary.uploader.upload(req.file.path);
      updates.image = upload.secure_url;
    }
    const updatedUser = await updateUserModel(id, updates);
    if (updatedUser) {
      delete updatedUser.password;
    }
    return res.json({ success: true, user: updatedUser });
  } catch (err) {
    console.error("updateUser error:", err);
    if (err.message && (err.message.includes("exists") || err.message.includes("in use"))) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    const userResponse = { ...user };
    delete userResponse.password;
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: userResponse,
      token,
    });
  } catch (err) {
    console.error("User login error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAppointmentsByUser = async (req, res) => {
  try {
    const { email } = req.params;
    const result = await pool.query(
      `SELECT 
         a.*, 
         TO_CHAR(a.appointment_date, 'YYYY-MM-DD') || 'T' || TO_CHAR(t.start_time, 'HH24:MI:SS') AS date,
         a.appointment_date, t.start_time, t.end_time,
         c.name AS chamber_name, c.address AS chamber_address,
         dc.room_no
       FROM appointment a
       JOIN users u ON a.user_id = u.id
       JOIN timeslot t ON a.timeslot_id = t.id
       JOIN chamber c ON t.chamber_id = c.id
       JOIN doctor_chamber dc ON dc.chamber_id = t.chamber_id AND dc.doctor_id = a.doctor_id
       WHERE u.email = $1
       ORDER BY a.appointment_date DESC, t.start_time DESC`,
      [email]
    );
    res.json({ success: true, appointments: result.rows });
  } catch (err) {
    console.error("Failed to fetch appointments:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const getPrescriptionsByUser = async (req, res) => {
  try {
    const { email } = req.params;
    const result = await pool.query(
      `SELECT 
         p.duration AS prescription_duration,
         TO_CHAR(m.visit_date, 'YYYY-MM-DD') AS visit_date,
         t.start_time, t.end_time,
         ('Dr. ' || d.first_name || ' ' || d.last_name) AS doctor_name,
         c.name AS chamber_name, c.address AS chamber_address,
         dc.room_no,
         m.id, m.diagnosis, m.notes AS precription_notes,
         dr.name AS drug_name, dr.description AS drug_description,
         pd.quantity AS drug_quantity, pd.notes AS drug_notes
       FROM medical_record m
       JOIN users u ON m.user_id = u.id
       JOIN appointment a ON a.id = m.appointment_id
       JOIN timeslot t ON a.timeslot_id = t.id
       JOIN chamber c ON t.chamber_id = c.id
       JOIN doctor_chamber dc ON dc.chamber_id = t.chamber_id AND dc.doctor_id = a.doctor_id
       JOIN doctor d ON d.id = m.doctor_id
       JOIN prescription p ON p.medical_rec_id = m.id
       JOIN prescription_drug pd ON pd.prescription_id = p.id
       JOIN drug dr ON dr.id = pd.drug_id
       WHERE u.email = $1
       ORDER BY a.appointment_date DESC, t.start_time DESC`,
      [email]
    );
    res.json({ success: true, prescriptions: result.rows });
  } catch (err) {
    console.error("Failed to fetch prescriptions:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Mark appointment as paid and create billing record
export const markAppointmentAsPaid = async (req, res) => {
  const { id } = req.params;

  try {
    const appointmentResult = await pool.query(
      "SELECT * FROM appointment WHERE id = $1",
      [id]
    );

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    const appointment = appointmentResult.rows[0];

    // Get doctor fees
    const docRes = await pool.query("SELECT fees FROM doctor WHERE id = $1", [appointment.doctor_id]);
    const fees = docRes.rows[0]?.fees || 500;

    // Update appointment status
    await pool.query("UPDATE appointment SET status = 'paid' WHERE id = $1", [id]);

    // Insert billing info
    const billingRes = await pool.query(
      `INSERT INTO billing (appointment_id, amount, paid_on)
       VALUES ($1, $2, CURRENT_DATE)
       RETURNING *`,
      [id, fees]
    );
    console.log("Billing result:", billingRes.rows[0]);

    res.json({ success: true, billing: billingRes.rows[0] });
  } catch (err) {
    console.error("Error updating payment status:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const cancelAppointment = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("UPDATE appointment SET status = 'cancelled' WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }
    res.json({ success: true, appointment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to cancel appointment" });
  }
};

