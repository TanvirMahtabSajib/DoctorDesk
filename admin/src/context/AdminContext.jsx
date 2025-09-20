import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

// Create the context
export const AdminContext = createContext();

export default function AdminContextProvider({ children }) {
  const [Token, setToken] = useState(localStorage.getItem('Token') || '');
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [chambers, setChambers] = useState([]);
  const [timeslots, setTimeslots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);

  // New state for billing, prescriptions, medical records, and drugs
  const [billing, setBilling] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [drugs, setDrugs] = useState([]);

  const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
  const navigate = useNavigate();

  // Authorization header for authenticated requests
  const authHeader = useMemo(
    () => ({
      headers: { Authorization: `Bearer ${Token}` },
    }),
    [Token]
  );

  useEffect(() => {
    const storedToken = localStorage.getItem('Token');
    if (storedToken) {
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (Token) {
      // Fetch initial data when admin is authenticated
      getAllDoctors();
      getSpecialties();
      getChambers();
      getTimeslots();
      getAllAppointments();
      getAdminStats();
      // (Other data like billing, prescriptions, etc., are fetched on their respective pages)
    }
  }, [Token]);

  useEffect(() => {
    if (Token) {
      localStorage.setItem('Token', Token);
    } else {
      localStorage.removeItem('Token');
    }
  }, [Token]);

  // --- Auth Functions ---
  const loginAdmin = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post(`${backendUrl}/api/admin/login`, { email, password });
      const data = response.data;
      if (data.success) {
        setToken(data.Token);
        toast.success(data.message);
        navigate('/admin-dashboard');
        return { success: true, message: data.message };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message || 'Login failed.' };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Network error or server unavailable.';
      toast.error(errorMessage);
      console.error('Login error:', error);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logoutAdmin = () => {
    setToken('');
    setDoctors([]);
    setSpecialties([]);
    setChambers([]);
    setTimeslots([]);
    setAppointments([]);
    setStats(null);
    setBilling([]);
    setPrescriptions([]);
    setMedicalRecords([]);
    setDrugs([]);
    toast.info('Logged out successfully!');
    navigate('/login');
  };

  const isAuthenticated = !!Token;

  // --- Doctor Management ---
  const getAllDoctors = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/doctors/all`, {}, authHeader);
      if (data.success) {
        setDoctors(data.doctors);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch doctors');
      console.error(error);
    }
  };

  const addDoctor = async (formData) => {
    if (!Token) return { success: false, message: 'Not authenticated.' };
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/doctors`, formData, authHeader);
      if (data.success) {
        toast.success(data.message);
        getAllDoctors();
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to add doctor.';
      toast.error(errorMessage);
      console.error(error);
      return { success: false, message: errorMessage };
    }
  };

  const updateDoctor = async (id, formData) => {
    if (!Token) return { success: false, message: 'Not authenticated.' };
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/doctors/${id}`, formData, authHeader);
      if (data.success) {
        toast.success('Doctor updated successfully');
        getAllDoctors();
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update doctor.';
      toast.error(errorMessage);
      console.error(error);
      return { success: false, message: errorMessage };
    }
  };

  const deleteDoctor = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/doctors/${id}`, authHeader);
      if (data.success) {
        toast.success('Doctor deleted successfully');
        getAllDoctors();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete doctor');
      console.error(error);
    }
  };

  // --- Specialty Management ---
  const getSpecialties = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/specialties`, authHeader);
      if (data.success) {
        setSpecialties(data.specialties);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch specialties');
      console.error(error);
    }
  };

  const addSpecialty = async (name) => {
    if (!Token) return;
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/specialties`, { name }, authHeader);
      if (data.success) {
        toast.success('Specialty added successfully');
        getSpecialties();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to add specialty');
      console.error(error);
    }
  };

  const updateSpecialty = async (id, name) => {
    if (!Token) return;
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/specialties/${id}`, { name }, authHeader);
      if (data.success) {
        toast.success('Specialty updated successfully');
        getSpecialties();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to update specialty');
      console.error(error);
    }
  };

  const deleteSpecialty = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/specialties/${id}`, authHeader);
      if (data.success) {
        toast.success('Specialty deleted successfully');
        getSpecialties();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete specialty');
      console.error(error);
    }
  };

  // --- Chamber Management ---
  const getChambers = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/chambers`, authHeader);
      if (data.success) {
        setChambers(data.chambers);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch chambers');
      console.error(error);
    }
  };

  const addChamber = async (chamberData) => {
    if (!Token) return;
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/chambers`, chamberData, authHeader);
      if (data.success) {
        toast.success('Chamber added successfully');
        getChambers();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to add chamber');
      console.error(error);
    }
  };

  const updateChamber = async (id, chamberData) => {
    if (!Token) return;
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/chambers/${id}`, chamberData, authHeader);
      if (data.success) {
        toast.success('Chamber updated successfully');
        getChambers();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to update chamber');
      console.error(error);
    }
  };

  const deleteChamber = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/chambers/${id}`, authHeader);
      if (data.success) {
        toast.success('Chamber deleted successfully');
        getChambers();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete chamber');
      console.error(error);
    }
  };

  // --- Timeslot Management ---
  const getTimeslots = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/timeslots`, authHeader);
      if (data.success) {
        setTimeslots(data.timeslots);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch timeslots');
      console.error(error);
    }
  };

  const addTimeslot = async (timeslotData) => {
    if (!Token) return;
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/timeslots`, timeslotData, authHeader);
      if (data.success) {
        toast.success('Timeslot added successfully');
        getTimeslots();
        getAllDoctors(); // refresh doctors (update their timeslots)
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to add timeslot');
      console.error(error);
    }
  };

  const updateTimeslot = async (id, timeslotData) => {
    if (!Token) return;
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/timeslots/${id}`, timeslotData, authHeader);
      if (data.success) {
        toast.success('Timeslot updated successfully');
        getTimeslots();
        getAllDoctors();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to update timeslot');
      console.error('Update Timeslot Error:', error.response?.data || error);
    }
  };

  const deleteTimeslot = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/timeslots/${id}`, authHeader);
      if (data.success) {
        toast.success('Timeslot deleted successfully');
        getTimeslots();
        getAllDoctors();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete timeslot');
      console.error(error);
    }
  };

  // --- Appointment Management ---
  const getAllAppointments = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/appointments`, authHeader);
      if (data.success) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch appointments');
      console.error(error);
    }
  };

  const addAppointment = async (appointmentData) => {
    if (!Token) return;
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/appointments`, appointmentData, authHeader);
      if (data.success) {
        toast.success('Appointment added successfully');
        getAllAppointments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to add appointment');
      console.error(error);
    }
  };

  const updateAppointmentStatus = async (id, status, reason) => {
    if (!Token) return;
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/appointments/${id}`, { status, reason }, authHeader);
      if (data.success) {
        toast.success('Appointment updated successfully');
        getAllAppointments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to update appointment');
      console.error(error);
    }
  };

  const deleteAppointment = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/appointments/${id}`, authHeader);
      if (data.success) {
        toast.success('Appointment deleted successfully');
        getAllAppointments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete appointment');
      console.error(error);
    }
  };

  // --- Medical Record Management ---
  const getMedicalRecords = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/medical-records`, authHeader);
      if (data.success) {
        setMedicalRecords(data.medicalRecords);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch medical records');
      console.error(error);
    }
  };

  // (AddMedicalRecord, updateMedicalRecord, deleteMedicalRecord can be implemented similarly if needed)

  // --- Prescription Management ---
  const getPrescriptions = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/prescriptions`, authHeader);
      if (data.success) {
        setPrescriptions(data.prescriptions);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch prescriptions');
      console.error(error);
    }
  };

  const addPrescription = async (prescriptionData) => {
    if (!Token) return { success: false, message: 'Not authenticated.' };
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/prescriptions`, prescriptionData, authHeader);
      if (data.success) {
        toast.success('Prescription added successfully');
        getPrescriptions();
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to add prescription.';
      toast.error(errorMessage);
      console.error(error);
      return { success: false, message: errorMessage };
    }
  };

  const updatePrescription = async (id, prescriptionData) => {
    if (!Token) return { success: false, message: 'Not authenticated.' };
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/prescriptions/${id}`, prescriptionData, authHeader);
      if (data.success) {
        toast.success('Prescription updated successfully');
        getPrescriptions();
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update prescription.';
      toast.error(errorMessage);
      console.error(error);
      return { success: false, message: errorMessage };
    }
  };

  const deletePrescription = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/prescriptions/${id}`, authHeader);
      if (data.success) {
        toast.success('Prescription deleted successfully');
        getPrescriptions();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete prescription');
      console.error(error);
    }
  };

  // --- Drug Management (list only) ---
  const getDrugs = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/drugs`, authHeader);
      if (data.success) {
        setDrugs(data.drugs);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch drugs');
      console.error(error);
    }
  };

  // --- Billing Management ---
  const getBilling = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/billing`, authHeader);
      if (data.success) {
        setBilling(data.billing);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch billing records');
      console.error(error);
    }
  };

  const addBilling = async (billingData) => {
    if (!Token) return { success: false, message: 'Not authenticated.' };
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/billing`, billingData, authHeader);
      if (data.success) {
        toast.success('Billing record added successfully');
        getBilling();
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to add billing record.';
      toast.error(errorMessage);
      console.error(error);
      return { success: false, message: errorMessage };
    }
  };

  const updateBilling = async (id, billingData) => {
    if (!Token) return { success: false, message: 'Not authenticated.' };
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/billing/${id}`, billingData, authHeader);
      if (data.success) {
        toast.success('Billing record updated successfully');
        getBilling();
        return { success: true };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update billing record.';
      toast.error(errorMessage);
      console.error(error);
      return { success: false, message: errorMessage };
    }
  };

  const deleteBilling = async (id) => {
    if (!Token) return;
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/billing/${id}`, authHeader);
      if (data.success) {
        toast.success('Billing record deleted successfully');
        getBilling();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to delete billing record');
      console.error(error);
    }
  };

  // --- Dashboard Stats ---
  const getAdminStats = async () => {
    if (!Token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/stats`, authHeader);
      if (data.success) {
        setStats(data.stats);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to fetch admin stats');
      console.error(error);
    }
  };

  const contextValue = {
    // state
    Token,
    isAuthenticated,
    loading,
    doctors,
    specialties,
    chambers,
    timeslots,
    appointments,
    stats,
    billing,
    prescriptions,
    medicalRecords,
    drugs,

    // auth
    loginAdmin,
    logoutAdmin,
    setToken,

    // doctors
    getAllDoctors,
    addDoctor,
    updateDoctor,
    deleteDoctor,

    // specialties
    getSpecialties,
    addSpecialty,
    updateSpecialty,
    deleteSpecialty,

    // chambers
    getChambers,
    addChamber,
    updateChamber,
    deleteChamber,

    // timeslots
    getTimeslots,
    addTimeslot,
    updateTimeslot,
    deleteTimeslot,

    // appointments
    getAllAppointments,
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,

    // medical records
    getMedicalRecords,

    // prescriptions
    getPrescriptions,
    addPrescription,
    updatePrescription,
    deletePrescription,

    // drugs
    getDrugs,

    // billing
    getBilling,
    addBilling,
    updateBilling,
    deleteBilling,

    // stats
    getAdminStats,
  };

  return <AdminContext.Provider value={contextValue}>{children}</AdminContext.Provider>;
}

// Custom hook for using admin context
export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminContextProvider');
  }
  return context;
};
