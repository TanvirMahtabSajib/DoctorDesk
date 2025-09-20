import React from "react";
import {
  Stethoscope,
  CalendarCheck,
  ShieldCheck,
  Clock,
  Users2,
  Pill // ✅ valid Lucide icon for medicine
} from "lucide-react";

const About = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      {/* Header */}
      <div className="text-center mb-14">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">About Us</h1>
        <p className="text-lg md:text-xl text-gray-600">Your trusted healthcare companion</p>
      </div>

      <div className="space-y-12">
        {/* Mission Section */}
        <section className="bg-white border rounded-xl shadow p-6 md:p-8">
          <h2 className="text-2xl font-semibold text-blue-700 mb-4">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed">
            We are dedicated to making healthcare accessible and convenient for everyone. Our platform connects patients
            with qualified doctors, simplifying the process of booking appointments and receiving trusted medical care.
          </p>
        </section>

        {/* What We Do Section */}
        <section className="bg-white border rounded-xl shadow p-6 md:p-8">
          <h2 className="text-2xl font-semibold text-blue-700 mb-6">What We Do</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="flex justify-center mb-3 text-blue-600">
                <Stethoscope size={32} />
              </div>
              <h3 className="font-semibold text-lg mb-2">Find Doctors</h3>
              <p className="text-gray-600 text-sm">Browse our network of licensed and experienced specialists.</p>
            </div>
            <div>
              <div className="flex justify-center mb-3 text-blue-600">
                <CalendarCheck size={32} />
              </div>
              <h3 className="font-semibold text-lg mb-2">Book Appointments</h3>
              <p className="text-gray-600 text-sm">Easily schedule visits at your convenience online.</p>
            </div>
            <div>
              <div className="flex justify-center mb-3 text-blue-600">
                <Pill size={32} />

              </div>
              <h3 className="font-semibold text-lg mb-2">Quality Care</h3>
              <p className="text-gray-600 text-sm">Receive top-quality care and medical consultations.</p>
            </div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="bg-white border rounded-xl shadow p-6 md:p-8">
          <h2 className="text-2xl font-semibold text-blue-700 mb-6">Why Choose Us</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-start gap-2 mb-4">
                <ShieldCheck className="text-green-600 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">Verified Doctors</h4>
                  <p className="text-gray-600 text-sm">All our doctors are licensed and verified professionals.</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CalendarCheck className="text-green-600 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">Easy Booking</h4>
                  <p className="text-gray-600 text-sm">Simple and quick appointment booking process.</p>
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-start gap-2 mb-4">
                <Users2 className="text-green-600 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">Multiple Specialties</h4>
                  <p className="text-gray-600 text-sm">A wide range of medical specialties at your fingertips.</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="text-green-600 mt-1" size={20} />
                <div>
                  <h4 className="font-semibold text-gray-800">24/7 Support</h4>
                  <p className="text-gray-600 text-sm">Round-the-clock assistance for peace of mind.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="bg-blue-50 border border-blue-200 rounded-xl p-6 md:p-8 text-center">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Get In Touch</h2>
          <p className="text-gray-600 mb-6">Have questions? We’re here to help you anytime.</p>
          <div className="flex flex-col md:flex-row justify-center gap-10 text-gray-700 text-sm">
            <div>
              <p className="font-semibold text-blue-800">✉️ Email</p>
              <p>support@healthcare.com</p>
            </div>
            <div>
              <p className="font-semibold text-blue-800">📞 Phone</p>
              <p>+1 (555) 123-4567</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
