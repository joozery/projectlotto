import React from 'react';

function AddDomainForm({ 
  showAddForm, 
  newDomain, 
  newThDomain, 
  templateId, 
  updateNewDomain, 
  updateThDomain, 
  updateTemplateId, 
  addNewTemplate 
}) {
  if (!showAddForm) return null;

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 mb-8 animate-fadeIn">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <h2 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
          เพิ่มโดเมนใหม่
        </h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Domain
          </label>
          <input
            type="text"
            value={newDomain}
            onChange={updateNewDomain}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 text-base"
            placeholder="example.com"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Thai Domain
          </label>
          <input
            type="text"
            value={newThDomain}
            onChange={updateThDomain}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 text-base"
            placeholder="example-th.com"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-base font-semibold text-gray-700">
            Template
          </label>
          <select
            value={templateId}
            onChange={updateTemplateId}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 text-base"
          >
            <option value={1}>Template 1 (ไทย/ลาว)</option>
            <option value={2}>Template 2 (อังกฤษ)</option>
            <option value={3}>Template 3 (เวียดนาม)</option>
          </select>
        </div>
        
        <div className="flex items-end">
          <button
            onClick={addNewTemplate}
            className="w-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-green-600 hover:via-emerald-600 hover:to-teal-700 transform hover:scale-105 transition-all duration-300 shadow-lg text-base"
          >
            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            เพิ่มโดเมน
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddDomainForm;
