import React from 'react';

function DomainTable({ data, goToPortal }) {
  const getTemplateName = (templateId) => {
    switch (templateId) {
      case 1: return "Template 1 (ไทย/ลาว)";
      case 2: return "Template 2 (อังกฤษ)";
      case 3: return "Template 3 (เวียดนาม)";
      default: return "Unknown";
    }
  };

  const getStatusBadge = (status) => {
    const isActive = status === "active";
    return (
      <span className={`inline-flex items-center px-4 py-2 rounded-2xl text-sm font-semibold ${
        isActive 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-red-100 text-red-800 border border-red-200'
      }`}>
        <div className={`w-2 h-2 rounded-full mr-2 ${
          isActive ? 'bg-green-500' : 'bg-red-500'
        }`}></div>
        {isActive ? 'Active' : 'Inactive'}
      </span>
    );
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 overflow-hidden">
      <div className="px-6 py-4 border-b border-white/20 bg-gradient-to-r from-purple-50/50 to-blue-50/50">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center mr-3">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            รายการโดเมน
          </h3>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/20">
          <thead className="bg-gradient-to-r from-purple-50/30 to-blue-50/30">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Domain</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Template</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white/50 divide-y divide-white/20">
            {data.map((item) => (
              <tr key={item.Id} className="hover:bg-white/80 transition-all duration-300 group">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-100 to-blue-100 text-purple-800 rounded-xl text-base font-bold shadow-md">
                    {item.Id}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-base font-semibold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">
                    {item.Domain}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-700 font-medium">
                    {getTemplateName(item.TemplateId)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(item.Status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => goToPortal(item.Domain)}
                    className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white font-semibold py-2 px-4 rounded-xl hover:from-blue-600 hover:via-purple-600 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 shadow-lg text-sm"
                  >
                    <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    ไปยัง Portal
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DomainTable;
