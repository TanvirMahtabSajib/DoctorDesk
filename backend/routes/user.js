// backend/routes/user.js
import express from "express";
import { registerUser, loginUser, updateUser, getAppointmentsByUser,markAppointmentAsPaid,cancelAppointment,getPrescriptionsByUser } from "../controllers/userController.js";
import upload from "../middlewares/multer.js";

const userRouter = express.Router();

userRouter.post("/register", upload.single("image"), registerUser);
userRouter.post("/login", loginUser);
userRouter.put("/update/:id", upload.single("image"), updateUser);
userRouter.get("/appointments/:email", getAppointmentsByUser);
userRouter.get("/prescriptions/:email", getPrescriptionsByUser);
userRouter.put("/appointments/:id/pay", markAppointmentAsPaid);
userRouter.put("/appointments/:id/cancel", cancelAppointment);


export default userRouter;