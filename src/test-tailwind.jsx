import React from 'react';
import './simple-test.css';

function TestTailwind() {
  return (
    <div className="min-h-screen bg-blue-500 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Tailwind CSS Test</h1>
        <p className="text-gray-600 mb-6">หากคุณเห็นการออกแบบนี้ แสดงว่า Tailwind CSS ทำงานแล้ว!</p>
        
        <div className="space-y-4 mb-6">
          <div className="bg-blue-100 p-4 rounded">
            <div className="text-xl font-bold text-blue-600">Blue Card (Tailwind)</div>
          </div>
          <div className="bg-green-100 p-4 rounded">
            <div className="text-xl font-bold text-green-600">Green Card (Tailwind)</div>
          </div>
          <div className="bg-purple-100 p-4 rounded">
            <div className="text-xl font-bold text-purple-600">Purple Card (Tailwind)</div>
          </div>
        </div>
        
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Test Button (Tailwind)
        </button>
        
        {/* CSS Test Section */}
        <div className="mt-8 pt-8 border-t border-gray-300">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">CSS Test (Fallback)</h2>
          <div className="test-tailwind">
            <h1>CSS Working!</h1>
            <p>หากคุณเห็นการออกแบบนี้ แสดงว่า CSS ทำงานแล้ว</p>
            <div className="card blue-card">Blue Card (CSS)</div>
            <div className="card green-card">Green Card (CSS)</div>
            <div className="card purple-card">Purple Card (CSS)</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestTailwind;
