import React from "react";
import { specialityData } from "../assets/assets";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react"; // you can swap this with any other icon library

const SpecialityMenu = () => {
  return (
    <div id="speciality" className="py-16 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Find By Speciality</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our extensive list of doctors, schedule your appointment with trusted specialists
          </p>
        </div>

        {/* Speciality Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
          {specialityData.map((item, index) => (
            <Link
              onClick={() => window.scrollTo(0, 0)}
              key={index}
              to={`./doctors/${item.speciality}`}
              className="group flex flex-col items-center p-4 md:p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 hover:bg-blue-50"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 mb-3 md:mb-4 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <img src={item.image} alt={item.speciality} className="w-10 h-10 md:w-12 md:h-12 object-contain" />
              </div>
              <p className="text-sm md:text-base font-medium text-gray-700 text-center group-hover:text-blue-600 transition-colors duration-300">
                {item.speciality}
              </p>
            </Link>
          ))}

          {/* ➕ Others Option */}
<div className="col-span-full flex justify-center mt-4">
  <Link
    onClick={() => window.scrollTo(0, 0)}
    to="/doctors"
    className="group flex flex-col items-center p-4 md:p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 hover:bg-blue-50"
  >
    <div className="w-16 h-16 md:w-20 md:h-20 mb-3 md:mb-4 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
      <ArrowRight className="w-8 h-8 text-gray-600 group-hover:text-blue-600" />
    </div>
    <p className="text-sm md:text-base font-medium text-gray-700 text-center group-hover:text-blue-600 transition-colors duration-300">
      Others
    </p>
  </Link>
</div>

        </div>
      </div>
    </div>
  );
};

export default SpecialityMenu;
