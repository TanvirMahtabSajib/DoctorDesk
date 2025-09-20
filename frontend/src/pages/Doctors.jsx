import React, { useContext, useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/context";

const Doctors = () => {
  const { speciality } = useParams();
  const { doctors, specialties, getSpecialties } = useContext(AppContext);

  const [searchSpecTerm, setSearchSpecTerm] = useState("");
  const [filteredSpecialties, setFilteredSpecialties] = useState([]);
  const [searchDocTerm, setSearchDocTerm] = useState("");
  const [filteredDocSuggestions, setFilteredDocSuggestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getSpecialties();
  }, [getSpecialties]);

  // Filter specialties dropdown
  useEffect(() => {
    if (!searchSpecTerm) {
      setFilteredSpecialties([]);
    } else {
      const term = searchSpecTerm.toLowerCase();
      setFilteredSpecialties(
        specialties.filter((s) => s.name.toLowerCase().includes(term))
      );
    }
  }, [searchSpecTerm, specialties]);

  // Filter doctor suggestions
  useEffect(() => {
    if (!searchDocTerm.trim()) {
      setFilteredDocSuggestions([]);
    } else {
      const term = searchDocTerm.toLowerCase();
      setFilteredDocSuggestions(
        doctors
          .filter((doc) =>
            `${doc.first_name} ${doc.last_name}`.toLowerCase().includes(term)
          )
          .slice(0, 5)
      );
    }
  }, [searchDocTerm, doctors]);

  // Compute displayed docs
  const displayedDocs = useMemo(() => {
    let list = doctors;
    if (speciality) {
      const lowerSpec = speciality.toLowerCase();
      list = list.filter((doc) =>
        doc.specialties.some((s) => s.name.toLowerCase() === lowerSpec)
      );
    }
    if (searchDocTerm.trim()) {
      const term = searchDocTerm.toLowerCase();
      list = list.filter((doc) =>
        `${doc.first_name} ${doc.last_name}`.toLowerCase().includes(term)
      );
    }
    return list;
  }, [doctors, speciality, searchDocTerm]);

  const handleFilterClick = (specName) => {
    navigate(
      specName
        ? `/doctors/${encodeURIComponent(specName.toLowerCase())}`
        : "/doctors"
    );
    setSearchSpecTerm("");
  };

  const handleSearchSelectSpec = (specialtyName) => {
    handleFilterClick(specialtyName);
  };

  const handleDocSelect = (doc) => {
    setSearchDocTerm("");
    setFilteredDocSuggestions([]);
    navigate(`/appointment/${doc.id}`);
  };

  return (
    <div className="px-4 md:px-20 py-10">
      <p className="text-lg font-medium mb-6">Browse through the specialist doctors</p>

      {/* Specialty Search Bar */}
      <div className="mb-6 relative">
        <input
          type="text"
          placeholder="Search specialties..."
          value={searchSpecTerm}
          onChange={(e) => setSearchSpecTerm(e.target.value)}
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {filteredSpecialties.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filteredSpecialties.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSearchSelectSpec(s.name)}
                className="w-full text-left px-4 py-2 hover:bg-blue-50"
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Doctor Name Search Bar */}
      <div className="mb-6 relative">
        <input
          type="text"
          placeholder="Search doctors by name..."
          value={searchDocTerm}
          onChange={(e) => setSearchDocTerm(e.target.value)}
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        {filteredDocSuggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filteredDocSuggestions.map((doc) => (
              <button
                key={doc.id}
                onClick={() => handleDocSelect(doc)}
                className="w-full text-left px-4 py-2 hover:bg-green-50"
              >
                Dr. {doc.first_name} {doc.last_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filters & Grid */}
      <div className="flex gap-8">
        {/* Sidebar Filter */}
        <div className="hidden md:block w-64">
          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-semibold mb-4">Specialties</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              <button
                onClick={() => handleFilterClick("")}
                className={`w-full text-left px-3 py-2 rounded border transition-colors ${
                  !speciality
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                All Doctors
              </button>
              {[...specialties, { id: -1, name: "Others" }].map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleFilterClick(s.name)}
                  className={`w-full text-left px-3 py-2 rounded border transition-colors ${
                    speciality?.toLowerCase() === s.name.toLowerCase()
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Doctors Grid */}
        <div className="flex-1">
          {speciality && (
            <div className="mb-4">
              <span className="text-gray-600">Showing for:</span>
              <strong className="ml-2">
                {speciality.charAt(0).toUpperCase() + speciality.slice(1)}
              </strong>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => navigate(`/appointment/${doc.id}`)}
                className="bg-white border rounded-lg p-4 hover:shadow-lg cursor-pointer"
              >
                <img
                  src={doc.image}
                  alt={`${doc.first_name} ${doc.last_name}`}
                  className="w-full h-48 object-cover rounded mb-4 bg-gray-100"
                />
                <h3 className="font-semibold text-lg text-gray-800 mb-1 text-center">
                  Dr. {doc.first_name} {doc.last_name}
                </h3>
                <p className="text-sm text-gray-500 italic text-center mb-3">
                  {doc.degrees?.[0] || doc.degree || "N/A"}, {doc.specialties?.[0]?.name || "No Specialty"}
                </p>
                <div className="text-sm text-gray-600 space-y-1 flex-1">
                  <p><span className="font-medium">Email:</span> {doc.email}</p>
                  <p><span className="font-medium">Phone:</span> {doc.phone}</p>
                  <p><span className="font-medium">Fees:</span> ৳ {doc.fees || 500}</p>
                </div>
                <div className="mt-4 text-center">
                  <span
                    className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${
                      doc.availability ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {doc.availability ? "Available" : "Not Available"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {displayedDocs.length === 0 && (
            <div className="text-center mt-10">
              <p className="text-gray-500 mb-2">No doctors found.</p>
              <button
                onClick={() => handleFilterClick("")} className="text-blue-600 hover:text-blue-800 underline"
              >
                View all doctors
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
