import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/context";
import axios from "axios";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
// Import autoTable plugin correctly
import autoTable from "jspdf-autotable";
import { format } from "date-fns";

const MyPrescriptions = () => {
  const { user } = useContext(AppContext);
  const [prescriptions, setPrescriptions] = useState([]);
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    if (user?.email) {
      fetchPrescriptions(user.email);
    }
  }, [user]);

  const fetchPrescriptions = async (email) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/user/prescriptions/${encodeURIComponent(email)}`
      );
      if (data.success && Array.isArray(data.prescriptions)) {
        setPrescriptions(data.prescriptions);
      } else {
        toast.error(data.message || "Failed to load Prescriptions");
      }
    } catch (err) {
      console.error("Error fetching Prescriptions:", err);
      toast.error("Server error while loading Prescriptions");
    }
  };

  const generatePDF = (prescription) => {
    try {
      const doc = new jsPDF();

      // Header
      doc.setFontSize(20);
      doc.text("Doctor's Prescription", 105, 15, { align: "center" });

      // Doctor and Chamber Info
      doc.setFontSize(12);
      doc.text(`Doctor: ${prescription.doctor_name}`, 14, 30);
      doc.text(`Chamber: ${prescription.chamber_name}`, 14, 38);
      doc.text(`Address: ${prescription.chamber_address}`, 14, 46);
      doc.text(`Room: ${prescription.room_no}`, 14, 54);
      doc.text(`Visit Date: ${prescription.visit_date}`, 14, 62);

      // Diagnosis and Notes
      doc.text(`Diagnosis: ${prescription.diagnosis}`, 14, 74);
      doc.text(`Prescription Notes:`, 14, 82);
      doc.setFontSize(11);
      
      // Handle long prescription notes with text wrapping
      const prescriptionNotes = prescription.precription_notes || "N/A";
      const splitNotes = doc.splitTextToSize(prescriptionNotes, 180);
      doc.text(splitNotes, 14, 90);

      // Calculate Y position for table based on notes length
      const notesHeight = splitNotes.length * 5;
      const tableStartY = 105 + notesHeight;

      // Drug Table using autoTable
      doc.setFontSize(13);
      doc.text("Prescribed Drugs", 14, tableStartY - 5);
      
      // Use autoTable correctly
      autoTable(doc, {
        startY: tableStartY,
        head: [["Drug Name", "Description", "Quantity", "Notes"]],
        body: [
          [
            prescription.drug_name || "N/A",
            prescription.drug_description || "N/A", 
            prescription.drug_quantity || "N/A",
            prescription.drug_notes || "—",
          ],
        ],
        theme: "grid",
        headStyles: { 
          fillColor: [22, 160, 133],
          textColor: [255, 255, 255],
          fontSize: 12
        },
        bodyStyles: {
          fontSize: 11
        },
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 60 },
          2: { cellWidth: 25 },
          3: { cellWidth: 55 }
        }
      });

      // Footer
      doc.setFontSize(10);
      doc.text(
        `Generated on: ${format(new Date(), "yyyy-MM-dd HH:mm")}`,
        14,
        doc.internal.pageSize.height - 10
      );

      // Save the PDF
      doc.save(`prescription_${prescription.id || 'unknown'}.pdf`);
      
      toast.success("PDF generated successfully!");
      
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">My Prescriptions</h2>

      {prescriptions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 text-lg">No prescriptions found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {prescriptions.map((prescription, idx) => (
            <div
              key={prescription.id || idx}
              className="bg-white p-5 rounded-2xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-xl font-semibold mb-1 text-gray-800">
                Dr. {prescription.doctor_name}
              </h3>
              <p className="text-sm text-gray-600 mb-2">
                Visit: {prescription.visit_date}
              </p>
              <div className="space-y-2">
                <p className="mb-1">
                  <strong className="text-gray-700">Diagnosis:</strong> 
                  <span className="ml-1">{prescription.diagnosis}</span>
                </p>
                <p className="mb-1">
                  <strong className="text-gray-700">Prescription Notes:</strong>
                  <span className="ml-1">{prescription.precription_notes || "None"}</span>
                </p>
              </div>
              
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="mb-1">
                  <strong className="text-gray-700">Drug:</strong> 
                  <span className="ml-1">{prescription.drug_name}</span>
                  {prescription.drug_quantity && (
                    <span className="ml-1 text-blue-600">({prescription.drug_quantity})</span>
                  )}
                </p>
                {prescription.drug_description && (
                  <p className="text-sm text-gray-600 mb-1">
                    {prescription.drug_description}
                  </p>
                )}
                {prescription.drug_notes && (
                  <p className="text-sm italic text-gray-600">
                    <strong>Note:</strong> {prescription.drug_notes}
                  </p>
                )}
              </div>
              
              <button
                onClick={() => generatePDF(prescription)}
                className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download PDF
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPrescriptions;