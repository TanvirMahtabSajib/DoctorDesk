import express from 'express';
import upload from '../middlewares/multer.js';

import {
  loginAdmin,
  addDoctor,
  getAllDoctors,
  updateDoctor,
  deleteDoctor,
  getAllAppointments,
  addAppointment,
  updateAppointment,
  deleteAppointment,
  getAdminStats,
  listSpecialtiesAdmin,
  addSpecialty,
  updateSpecialty,
  deleteSpecialty,
  listChambers,
  addChamber,
  updateChamber,
  deleteChamber,
  listTimeslots,
  addTimeslot,
  updateTimeslot,
  deleteTimeslot,
  listMedicalRecords,
  addMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
  listPrescriptions,
  addPrescription,
  updatePrescription,
  deletePrescription,
  listDrugs,
  addDrug,
  updateDrug,
  deleteDrug,
  listBilling,
  addBilling,
  updateBilling,
  deleteBilling,
} from '../controllers/adminController.js';

const router = express.Router();

// Authentication
router.post('/login', loginAdmin);

// Doctor management
router.post('/doctors', upload.single('file'), addDoctor);
router.post('/doctors/all', getAllDoctors);
router.put('/doctors/:id', upload.single('file'), updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

// Appointments management
router.get('/appointments', getAllAppointments);
router.post('/appointments', addAppointment);
router.put('/appointments/:id', updateAppointment);
router.delete('/appointments/:id', deleteAppointment);

// Dashboard stats
router.get('/stats', getAdminStats);

// Specialties
router.get('/specialties', listSpecialtiesAdmin);
router.post('/specialties', addSpecialty);
router.put('/specialties/:id', updateSpecialty);
router.delete('/specialties/:id', deleteSpecialty);

// Chambers
router.get('/chambers', listChambers);
router.post('/chambers', addChamber);
router.put('/chambers/:id', updateChamber);
router.delete('/chambers/:id', deleteChamber);

// Timeslots
router.get('/timeslots', listTimeslots);
router.post('/timeslots', addTimeslot);
router.put('/timeslots/:id', updateTimeslot);
router.delete('/timeslots/:id', deleteTimeslot);

// Medical records
router.get('/medical-records', listMedicalRecords);
router.post('/medical-records', addMedicalRecord);
router.put('/medical-records/:id', updateMedicalRecord);
router.delete('/medical-records/:id', deleteMedicalRecord);

// Prescriptions
router.get('/prescriptions', listPrescriptions);
router.post('/prescriptions', addPrescription);
router.put('/prescriptions/:id', updatePrescription);
router.delete('/prescriptions/:id', deletePrescription);

// Drugs
router.get('/drugs', listDrugs);
router.post('/drugs', addDrug);
router.put('/drugs/:id', updateDrug);
router.delete('/drugs/:id', deleteDrug);

// Billing
router.get('/billing', listBilling);
router.post('/billing', addBilling);
router.put('/billing/:id', updateBilling);
router.delete('/billing/:id', deleteBilling);

export default router;
