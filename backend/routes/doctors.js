// backend/routes/doctors.js
import express from "express";
import { getAllDoctorsWithMeta, getDoctorById, getTimeslotsByDoctor } from "../controllers/doctorController.js";

const router = express.Router();

router.get("/list", getAllDoctorsWithMeta);
router.get("/:id", getDoctorById);
router.get("/:id/timeslots", getTimeslotsByDoctor);

export default router;