import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';

function Domains() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">จัดการโดเมน</h1>
          <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg">
            เพิ่มโดเมนใหม่
          </button>
        </div>
        
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <p className="text-slate-600">หน้าจัดการโดเมนทั้งหมด</p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Domains;
