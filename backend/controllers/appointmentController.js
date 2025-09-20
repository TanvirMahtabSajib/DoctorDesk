import db from "../config/postgres.js";

// GET all appointments with associated user and doctor info
export const getAppointments = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        a.id, 
        a.user_id, 
        a.doctor_id, 
        a.timeslot_id, 
        a.booked_at, 
        a.status, 
        a.reason, 
        a.appointment_date,
        u.name AS user_name,
        d.first_name || ' ' || d.last_name AS doctor_name,
        t.start_time, 
        t.end_time
      FROM appointment a
      JOIN users u ON a.user_id = u.id
      JOIN doctor d ON a.doctor_id = d.id
      JOIN timeslot t ON a.timeslot_id = t.id
      ORDER BY a.appointment_date DESC, t.start_time;
    `);

    res.json({ success: true, appointments: result.rows });
  } catch (err) {
    console.error("Error fetching appointments:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch appointments" });
  }
};

// CREATE a new appointment
export const createAppointment = async (req, res) => {
  try {
    const {
      user_id,
      doctor_id,
      timeslot_id,
      status = "booked",
      reason = null,
      appointment_date,
    } = req.body;

    if (!user_id || !doctor_id || !timeslot_id || !appointment_date) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    // Check if timeslot exists
    const tsResult = await db.query("SELECT id FROM timeslot WHERE id = $1", [
      timeslot_id,
    ]);
    if (tsResult.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Timeslot not found" });
    }

    // Insert appointment
    const insertResult = await db.query(
       `INSERT INTO appointment (user_id, doctor_id, timeslot_id, status, reason, appointment_date)
   VALUES ($1, $2, $3, $4, initcap($5), $6)
   RETURNING *`,
      [
        user_id,
        doctor_id,
        timeslot_id,
        status,
        reason,
        new Date(appointment_date).toISOString().split("T")[0],
      ]
    );

    const appointment = insertResult.rows[0];

    // Fetch extended appointment metadata
    const metaResult = await db.query(
      `
      SELECT
  a.id,
  a.user_id,
  a.doctor_id,
  a.timeslot_id,
  a.status,
  a.reason,
  TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date, -- ✅ formatted
  t.start_time,
  t.end_time,
  c.name AS chamber_name,
  c.address AS chamber_address,
  dc.room_no
      FROM appointment a
      JOIN timeslot t ON a.timeslot_id = t.id
      JOIN chamber c ON c.id = t.chamber_id
      JOIN doctor_chamber dc ON dc.chamber_id = t.chamber_id AND dc.doctor_id = a.doctor_id
      WHERE a.id = $1
    `,
      [appointment.id]
    );

    res.json({ success: true, appointment: metaResult.rows[0] });
 } catch (err) {
  console.error("Error creating appointment:", err?.message || err.toString());

  let friendlyMessage = "Failed to create appointment";

  if (
    err?.code === "P0001" &&
    (err?.message?.includes("Timeslot is full") || err?.toString().includes("Timeslot is full"))
  ) {
    friendlyMessage = "Booking failed: Timeslot is already full.";
  }

  res.status(400).json({
    success: false,
    message: friendlyMessage,
  });
}





};

// UPDATE an appointment's status
export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res
        .status(400)
        .json({ success: false, message: "Status is required" });
    }

    const result = await db.query(
      "UPDATE appointment SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    res.json({ success: true, appointment: result.rows[0] });
  } catch (err) {
    console.error("Error updating appointment:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to update appointment" });
  }
};
