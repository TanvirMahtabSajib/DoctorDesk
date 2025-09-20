// src/context/context.jsx
import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const AppContext = createContext();

const AppContextProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);

  useEffect(() => {
    axios.defaults.baseURL = backendUrl;
    axios.defaults.headers.common["Authorization"] = token ? `Bearer ${token}` : "";
  }, [backendUrl, token]);

  useEffect(() => {
    token ? localStorage.setItem("token", token) : localStorage.removeItem("token");
  }, [token]);

  useEffect(() => {
    user ? localStorage.setItem("user", JSON.stringify(user)) : localStorage.removeItem("user");
  }, [user]);

  const getDoctors = async () => {
    try {
      const { data } = await axios.get("/api/doctors/list");
      if (Array.isArray(data)) {
        setDoctors(data);
      } else {
        throw new Error("Unexpected response fetching doctors");
      }
    } catch (err) {
      toast.error(err.message || "Failed to fetch doctors");
    }
  };

// FRONTEND: Simple defensive fix
const getSpecialties = async () => {
  try {
    const { data } = await axios.get("/api/specialties");
    
    // More defensive checking
    const specialtiesArray = data?.specialties || [];
    
    if (Array.isArray(specialtiesArray)) {
      setSpecialties(specialtiesArray);
      console.log('Specialties loaded:', specialtiesArray.length);
    } else {
      console.warn('Specialties is not an array:', specialtiesArray);
      setSpecialties([]);
    }
    
  } catch (err) {
    console.error("Specialty fetch error:", err);
    setSpecialties([]); // Set empty array on error
    toast.error("Failed to fetch specialties");
  }
};

  const getTimeslots = async (doctorId) => {
    try {
      const { data } = await axios.get(`/api/doctors/${doctorId}/timeslots`);
      if (Array.isArray(data.timeslots)) {
        return data.timeslots;
      } else {
        throw new Error("Unexpected response fetching timeslots");
      }
    } catch (err) {
      toast.error(err.message || "Failed to fetch timeslots");
      return [];
    }
  };

 const bookAppointment = async ({ user_id, doctor_id, timeslot_id, status, reason, appointment_date }) => {
  try {
    const { data } = await axios.post("/api/appointments", {
      user_id,
      doctor_id,
      timeslot_id,
      status,
      reason,
      appointment_date,
    });

    if (data.success) {
      return data.appointment;
    } else {
      throw new Error(data.message);
    }
  } catch (err) {
    const errorMessage =
      err.response?.data?.message || err.message || "Failed to book appointment";
    toast.error(errorMessage); // ✅ This ensures the specific message is shown
    return null;
  }
};

  useEffect(() => {
    getDoctors();
    getSpecialties();
  }, []);

  return (
    <AppContext.Provider
      value={{
        token,
        setToken,
        user,
        setUser,
        doctors,
        getDoctors,
        specialties,
        getSpecialties,
        getTimeslots,
        bookAppointment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;