import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';

function Templates() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Templates</h1>
          <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg">
            สร้าง Template ใหม่
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg border shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Template 1 (ไทย/ลาว)</h3>
            <p className="text-slate-600 mb-4">เท็มเพลตสำหรับหวยลาวภาษาไทย</p>
            <div className="flex space-x-2">
              <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">แก้ไข</button>
              <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">ดูตัวอย่าง</button>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Template 2 (อังกฤษ)</h3>
            <p className="text-slate-600 mb-4">เท็มเพลตสำหรับหวยลาวภาษาอังกฤษ</p>
            <div className="flex space-x-2">
              <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">แก้ไข</button>
              <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">ดูตัวอย่าง</button>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Template 3 (เวียดนาม)</h3>
            <p className="text-slate-600 mb-4">เท็มเพลตสำหรับหวยลาวภาษาเวียดนาม</p>
            <div className="flex space-x-2">
              <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">แก้ไข</button>
              <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">ดูตัวอย่าง</button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Templates;
