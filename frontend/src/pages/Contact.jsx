import React from 'react';

const Contact = () => {
  return (
    <div className="max-w-xl mx-auto p-6 text-center">
      <h1 className="text-2xl font-bold mb-4">Contact Us</h1>
      <p className="text-gray-700 mb-2">
        📍 <strong>Address:</strong> 123 Health Avenue, Dhaka, Bangladesh
      </p>
      <p className="text-gray-700 mb-2">
        📞 <strong>Phone:</strong> +880 123 456 7890
      </p>
      <p className="text-gray-700">
        📧 <strong>Email:</strong>{' '}
        <a href="mailto:support@doctordesk.com" className="text-blue-600 underline">
          support@doctordesk.com
        </a>
      </p>
    </div>
  );
};

export default Contact;
