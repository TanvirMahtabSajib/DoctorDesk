import React from 'react';

const Header = () => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-24 px-4">
      <div className="max-w-6xl mx-auto text-center">
        
        {/* Trust Badge */}
        <div className="inline-block bg-white/20 px-5 py-2 rounded-full text-sm font-medium tracking-wide mb-6 backdrop-blur-sm">
          ✅ Trusted by 10,000+ Patients
        </div>

        {/* Main Title */}
        <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
          Your Health,
          <span className="block text-cyan-300">
            Just a Click Away
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed">
          Book appointments with top doctors instantly. Skip the waiting room and get the care you need, when you need it most.
        </p>

        {/* Benefits */}
        <div className="flex flex-wrap justify-center gap-6 md:gap-12 mb-10 text-blue-100">
          {[
            { icon: "📅", text: "Instant Booking" },
            { icon: "⏰", text: "24/7 Availability" },
            { icon: "🔒", text: "Secure & Private" },
          ].map((item, index) => (
            <div key={index} className="flex items-center text-base md:text-lg">
              <span className="text-cyan-300 text-2xl mr-3">{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className="mb-8">
          <a
            href="#speciality"
            className="inline-block bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600 text-blue-900 font-bold py-4 px-10 rounded-xl text-lg transition-transform transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Book Appointment Now →
          </a>
        </div>

        {/* Social Proof */}
        <div className="text-blue-200 text-sm md:text-base">
          <span className="font-semibold text-white">💯 98% Patient Satisfaction</span> &nbsp;•&nbsp;
          Rated <span className="text-yellow-300">4.9/5</span> ⭐⭐⭐⭐⭐
        </div>
      </div>
    </div>
  );
};

export default Header;
