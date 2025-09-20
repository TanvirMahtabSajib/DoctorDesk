// doctor.js (Express router)
import express from 'express';
import {
  login_doctor,
  login_chamber,
  addPrescription,
  confirmAppointment,
  cancelAppointment,
  updateDoctorProfile,
  removeDoctorFromChamber,
  getChamberStats,
  fetchAppointmentsByDoctorId,
  fetchAllDrugs,
  getAllDoctorsGlobal,
  addDoctorToChamber,
  updateChamberDoctor,

} from '../controllers/doctor_chamberController.js';
import authenticateDoctor from '../middlewares/authenticateDoctor.js';

const router = express.Router();

// Authentication routes
router.post('/login-doctor', login_doctor);
router.post('/login-chamber', login_chamber);

// Doctor endpoints (protected by authenticateDoctor)
router.post('/doctor/:id/prescription',  addPrescription);
router.patch('/doctor/appointment/:id/confirm',  confirmAppointment);
router.patch('/doctor/appointment/:id/cancel',  cancelAppointment);
router.patch('/doctor/profile',  updateDoctorProfile);
router.get('/doctor/:id/appointments',  fetchAppointmentsByDoctorId);

// Drug endpoint (no auth required for listing drugs)
router.get('/drugs', fetchAllDrugs);

// Chamber endpoints (assumed to be protected by a separate middleware if needed)

router.delete('/doctor-chamber', removeDoctorFromChamber);
router.get('/chamber/:id/stats', getChamberStats);


// Add this route
router.get('/all-doctors-global', getAllDoctorsGlobal);
router.post('/chamber/add-doctor',  addDoctorToChamber);
router.patch('/chamber/doctor/:doctorId',  updateChamberDoctor);
router.delete('/chamber/remove-doctor',  removeDoctorFromChamber);


export default router;
