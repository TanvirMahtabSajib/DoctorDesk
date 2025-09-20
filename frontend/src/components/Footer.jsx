import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-16 px-4 mt-20">
      <div className="max-w-6xl mx-auto">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Info */}
          <div>
            <h3 className="text-2xl font-bold text-cyan-400 mb-4">Doctor Desk</h3>
            <p className="text-gray-400 mb-4 leading-relaxed">
              Your trusted healthcare partner. Book appointments with top doctors easily and securely.
            </p>
            <div className="flex space-x-4 text-xl text-cyan-300">
              <span title="Email">📧</span>
              <span title="Phone">📱</span>
              <span title="Website">🌐</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-cyan-300 mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="/" className="hover:text-white transition">Home</a></li>
              <li><a href="/doctors" className="hover:text-white transition">All Doctors</a></li>
              <li><a href="/about" className="hover:text-white transition">About Us</a></li>
              <li><a href="/contact" className="hover:text-white transition">Contact</a></li>
              <li>
                <a
                  href={import.meta.env.VITE_ADMIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  Admin Panel
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-semibold text-cyan-300 mb-4">Services</h4>
            <ul className="space-y-2 text-gray-300">
              <li>Online Consultation</li>
              <li>Health Records</li>
              <li>Lab Reports</li>
              <li>Emergency Care</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold text-cyan-300 mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-300 text-sm leading-relaxed">
              <li>📍 123 Medical Center St</li>
              <li>📞 +1 (555) 123-4567</li>
              <li>✉️ info@doctordesk.com</li>
              <li>🕒 24/7 Support Available</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            © 2025 <span className="text-cyan-400 font-medium">Doctor Desk</span>. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
