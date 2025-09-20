// src/context/Context.jsx
import React, { createContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const AppContext = createContext();
const backendUrl = import.meta.env.VITE_BACKEND_URL;

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    const token   = localStorage.getItem('doctorChamberToken');
    const doctor  = JSON.parse(localStorage.getItem('doctorData')  || 'null');
    const chamber = JSON.parse(localStorage.getItem('chamberData') || 'null');
    return { token, doctor, chamber, allDrugs: [], stats: null };
  });

  useEffect(() => {
    axios.defaults.baseURL = backendUrl;
    if (state.token) axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
    else delete axios.defaults.headers.common['Authorization'];
  }, [state.token]);

  useEffect(() => {
    if (state.token)   localStorage.setItem('doctorChamberToken', state.token);
    else                localStorage.removeItem('doctorChamberToken');
    if (state.doctor)  localStorage.setItem('doctorData', JSON.stringify(state.doctor));
    else                localStorage.removeItem('doctorData');
    if (state.chamber) localStorage.setItem('chamberData', JSON.stringify(state.chamber));
    else                localStorage.removeItem('chamberData');
  }, [state.token, state.doctor, state.chamber]);

  const getConfig = () => ({ headers: state.token ? { Authorization: `Bearer ${state.token}` } : {} });

  const loginDoctor = async (email, password) => {
    try {
      // 1) login and get token + doctor info
      const { data } = await axios.post('/api/doctor-chamber/login-doctor', { email, password });
      // 2) store token and basic doctor info
      setState({ token: data.token, doctor: data.doctor, chamber: null, allDrugs: [], stats: null });

      // 3) immediately fetch and attach appointments
      const apptRes = await axios.get(
        `/api/doctor-chamber/doctor/${data.doctor.id}/appointments`,
        getConfig()
      );
      setState(s => ({
        ...s,
        doctor: { ...s.doctor, appointments: apptRes.data.appointments }
      }));

      return data.doctor;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Doctor login failed');
      throw err;
    }
  };

  const loginChamber = async (email, password) => {
    try {
      const { data } = await axios.post('/api/doctor-chamber/login-chamber', { email, password });
      setState({ token: data.token, chamber: data.chamber, doctor: null, allDrugs: [], stats: null });
      return data.chamber;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Chamber login failed');
      throw err;
    }
  };

  // Fetch appointments
  const fetchAppointmentsByDoctorId = async () => {
    if (!state.doctor) return;
    const { data } = await axios.get(
      `/api/doctor-chamber/doctor/${state.doctor.id}/appointments`,
      getConfig()
    );
    setState(s => ({ ...s, doctor: { ...s.doctor, appointments: data.appointments } }));
  };

  // Fetch drugs
  const fetchDrugs = async () => {
    const { data } = await axios.get('/api/doctor-chamber/drugs', getConfig());
    setState(s => ({ ...s, allDrugs: data.drugs }));
  };

  // Update profile
  const updateDoctorProfile = async (formData) => {
    try {
      const { data } = await axios.patch('/api/doctor-chamber/doctor/profile', formData, getConfig());
      setState(s => ({ ...s, doctor: data.doctor }));
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  // Confirm / cancel appointment
  const confirmAppointment = async (id) => {
    await axios.patch(`/api/doctor-chamber/doctor/appointment/${id}/confirm`, {}, getConfig());
    fetchAppointmentsByDoctorId();
  };
  const cancelAppointment = async (id, reason = '') => {
    await axios.patch(`/api/doctor-chamber/doctor/appointment/${id}/cancel`, { reason }, getConfig());
    fetchAppointmentsByDoctorId();
  };

  // Add prescription
  const addPrescription = async (payload) => {
    if (!state.doctor) return;
    await axios.post(
      `/api/doctor-chamber/doctor/${state.doctor.id}/prescription`,
      payload,
      getConfig()
    );
    toast.success('Prescription added');
  };

  // Fetch chamber doctors
  const fetchChamberDoctors = async () => {
    if (!state.chamber) return;
    const { data } = await axios.get(`/api/doctor-chamber/chamber/${state.chamber.id}/doctors`, getConfig());
    setState(s => ({ ...s, chamber: { ...s.chamber, doctors: data.doctors } }));
  };

  // Fetch chamber stats
  const fetchChamberStats = async (chamberId) => {
    const { data } = await axios.get(`/api/doctor-chamber/chamber/${chamberId}/stats`, getConfig());
    setState(s => ({ ...s, stats: data.stats }));
    return data.stats;
  };

  // Get all doctors (for chamber to select from)
const getAllDoctorsGlobal = async () => {
  try {
    const { data } = await axios.get(`/api/doctor-chamber/all-doctors-global`, getConfig());
    return data;
  } catch (err) {
    toast.error('Failed to fetch all doctors');
    throw err;
  }
};

  // Add doctor to chamber
 const addDoctorToChamber = async (doctorId, chamberId, roomNumber) => {
  try {
    const res = await axios.post(
      '/api/doctor-chamber/chamber/add-doctor',
      {
        doctor_id: doctorId,
        chamber_id: chamberId,
        room_no: roomNumber
      },
      getConfig()
    );

    toast.success('Doctor added to chamber successfully');
    return res.data;               // <-- return the full payload, including `doctor`
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to add doctor to chamber');
    throw err;
  }
};


  // Update chamber doctor// inside your API utils / context file
const updateChamberDoctor = async (doctorId, chamberId, updateData) => {
  try {
    // build payload using the same field names your backend expects
    const payload = {
      doctor_id:  doctorId,
      chamber_id: chamberId,
      ...updateData
    };

    if (updateData.availability !== '') {
      payload.availability = updateData.availability === 'true';
    }
    if (updateData.fees !== '') {
      payload.fees = parseInt(updateData.fees, 10);
    }

    const res = await axios.patch(
      `/api/doctor-chamber/chamber/doctor/${doctorId}`,
      payload,
      getConfig()
    );

    toast.success('Doctor information updated successfully');
    return res.data;  // <-- return { success, message, doctor }
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to update doctor');
    throw err;
  }
};

  

  // Remove doctor from chamber
  // in your API utils / context file
const removeDoctorFromChamber = async (doctorId, chamberId) => {
  try {
    const res = await axios.delete(
      '/api/doctor-chamber/chamber/remove-doctor',
      {
        data: { doctor_id: doctorId, chamber_id: chamberId },
        ...getConfig()
      }
    );
    toast.success('Doctor removed from chamber successfully');
    return res.data;      // <-- return the { success, message, ... } payload
  } catch (err) {
    toast.error(
      err.response?.data?.message ||
      'Failed to remove doctor from chamber'
    );
    throw err;
  }
};

  // Logout
  const logout = () => {
    setState({ token: null, doctor: null, chamber: null, allDrugs: [], stats: null });
    localStorage.clear();
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        loginDoctor,
        loginChamber,
        fetchAppointmentsByDoctorId,
        fetchDrugs,
        updateDoctorProfile,
        confirmAppointment,
        cancelAppointment,
        addPrescription,
        logout,
        fetchChamberDoctors,
        fetchChamberStats,
        getAllDoctorsGlobal,
        addDoctorToChamber,
        updateChamberDoctor,
        removeDoctorFromChamber
      }}
    >
      {children}
    </AppContext.Provider>
  );
}