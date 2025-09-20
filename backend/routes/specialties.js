// backend/routes/specialties.js
import express from "express";
import { listSpecialties } from "../controllers/specialtyController.js";

const router = express.Router();
router.get("/", listSpecialties);

export default router;