import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/context";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../assets/assets.js";
import jsPDF from "jspdf";

const MyAppointments = () => {
  const { user, doctors } = useContext(AppContext);
  const [appointments, setAppointments] = useState([]);
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    if (user?.email) {
      fetchAppointments(user.email);
    }
  }, [user]);

  const fetchAppointments = async (email) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/user/appointments/${encodeURIComponent(email)}`
      );
      if (data.success && Array.isArray(data.appointments)) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message || "Failed to load appointments");
      }
    } catch (err) {
      console.error("Error fetching appointments:", err);
      toast.error("Server error while loading appointments");
    }
  };

  const getDoctor = (id) => doctors.find((d) => String(d.id) === String(id));

  const cancelAppointment = async (id) => {
    try {
      const { data } = await axios.put(`${backendUrl}/api/user/appointments/${id}/cancel`);
      if (data.success) {
        toast.success("Appointment cancelled");
        setAppointments((apps) => apps.map(a => a.id === id ? { ...a, status: "cancelled" } : a));
      }
    } catch (err) {
      toast.error("Failed to cancel appointment");
    }
  };

  const markAsPaid = async (id) => {
    try {
      const { data } = await axios.put(`${backendUrl}/api/user/appointments/${id}/pay`);
      if (data.success) {
        toast.success("Appointment marked as paid");
        setAppointments((apps) => apps.map(app => app.id === id ? { ...app, status: "paid", billing: data.billing } : app));
      }
    } catch (err) {
      toast.error("Failed to mark appointment as paid");
    }
  };

  const downloadBillingPDF = (app) => {
  try {
    const readableDate = new Date(app.appointment_date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const readablePaidDate = app.paid_on
      ? new Date(app.paid_on).toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "N/A";

    const doctor = getDoctor(app.doctor_id) || {};
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(40);
    doc.text("Billing Receipt", 20, 25);
    doc.setDrawColor(60);
    doc.setLineWidth(0.5);
    doc.line(20, 28, 190, 28);

    // Body Content
    doc.setFontSize(12);
    doc.setTextColor(0);
    let y = 40;
    const lineGap = 10;

    const lines = [
      [`Appointment ID`, app.id ?? "N/A"],
      [`Patient`, user.name ?? "N/A"],
      [`Doctor`, `Dr. ${doctor.first_name || "Unknown"} ${doctor.last_name || ""}`],
      [`Specialty`, doctor.specialties?.[0]?.name || "N/A"],
      [`Date`, readableDate],
      [`Time`, `${app.start_time} - ${app.end_time}`],
      [`Chamber`, app.chamber_name || "N/A"],
      [`Room No`, app.room_no || "N/A"],
      [`Amount Paid`, `BDT ${app.billing?.amount ? Number(app.billing.amount).toFixed(2) : "N/A"}`],
      [`Paid On`, readablePaidDate],
      [`Status`, app.status || "N/A"],
    ];

    lines.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, 25, y);
      doc.setFont("helvetica", "normal");
      doc.text(String(value), 75, y);
      y += lineGap;
    });

    // Border
    doc.setDrawColor(180);
    doc.rect(20, 30, 170, y - 30 + 5);

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Thank you for choosing our service!", 20, y + 15);

    // Save
    doc.save(`billing_${app.id}.pdf`);
  } catch (err) {
    console.error("PDF error:", err);
    toast.error("Failed to generate billing PDF");
  }
};



  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold">My Appointments</h1>
      {appointments.length === 0 ? (
        <p className="text-gray-500">No appointments found.</p>
      ) : (
        <div className="space-y-6">
          {appointments.map((app) => {
            const doc = getDoctor(app.doctor_id) || {};
            return (
              <div key={app.id} className="flex flex-col md:flex-row items-center bg-white shadow rounded-lg overflow-hidden">
                <div className="w-full md:w-1/4">
                  <img
                    src={doc.image || assets.default_user}
                    alt={`Dr. ${doc.first_name || "Unknown"}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-4 space-y-1">
                  <p className="text-lg font-semibold">
                    Dr. {doc.first_name || "Unknown"} {doc.last_name || ""}
                  </p>
                  <p className="text-sm text-gray-600">
                    {doc.specialties?.[0]?.name || "N/A"}
                  </p>
                  <p className="text-sm">
                    Location: {app.chamber_name}, {app.chamber_address}
                  </p>
                  <p className="text-sm mt-2">
                    <span className="font-medium">Date & Time:</span> {app.appointment_date} • {app.start_time} - {app.end_time}
                  </p>
                  <p className="text-sm font-medium capitalize">Status: {app.status}</p>
                  <p className="text-sm font-medium">Room No: {app.room_no || "N/A"}</p>
                </div>
                <div className="flex flex-col md:flex-row gap-2 p-4">
                  {app.status === "pending" && (
                    <>
                      <button onClick={() => markAsPaid(app.id)} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">Pay Online</button>
                      <button onClick={() => cancelAppointment(app.id)} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">Cancel</button>
                    </>
                  )}
                  {app.status === "paid" && (
                    <button onClick={() => downloadBillingPDF(app)} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">Download Billing PDF</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
