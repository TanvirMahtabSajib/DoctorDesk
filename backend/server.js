// backend/server.js
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectCloudinary from "./config/cloudinary.js";

import db from "./config/postgres.js";
import adminRouter from "./routes/admin.js";
import doctorRouter from "./routes/doctors.js";
import doctorRoutes from "./routes/Doctor_chamber.js";
import userRouter from "./routes/user.js";
import specialtyRouter from "./routes/specialties.js";
import appointmentRouter from "./routes/appointments.js";

const app = express();
const PORT = process.env.PORT || 4000;
connectCloudinary();

app.use(express.json());
app.use(cors());

app.use("/api/admin", adminRouter);
app.use("/api/appointments", appointmentRouter);
app.use("/api/doctors", doctorRouter);
app.use("/api/specialties", specialtyRouter);
app.use("/api/user", userRouter);
app.use("/api/doctor-chamber", doctorRoutes);

app.get("/", (req, res) => {
  res.send("Hello World");
});

// ✅ First check DB, then start server
db.query("SELECT NOW()")
  .then(({ rows }) => {
    console.log("✅ Database connected. Server time:", rows[0].now);

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to database:", err.message);
    process.exit(1);
  });
