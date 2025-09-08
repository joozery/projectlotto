import React from 'react';

function StatsCards({ data }) {
  const totalDomains = data.length;
  const activeDomains = data.filter(item => item.Status === "active").length;
  const templatesUsed = new Set(data.map(item => item.TemplateId)).size;

  const stats = [
    {
      title: "Total Domains",
      value: totalDomains,
      icon: (
        <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
        </svg>
      ),
      bgGradient: "from-purple-100 to-purple-200",
      textGradient: "from-purple-600 to-blue-600"
    },
    {
      title: "Active Domains",
      value: activeDomains,
      icon: (
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bgGradient: "from-green-100 to-emerald-200",
      textGradient: "from-green-600 to-emerald-600"
    },
    {
      title: "Templates Used",
      value: templatesUsed,
      icon: (
        <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      bgGradient: "from-blue-100 to-indigo-200",
      textGradient: "from-blue-600 to-indigo-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div 
          key={index}
          className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 hover:transform hover:scale-105 transition-all duration-300 group"
        >
          <div className="flex items-center">
            <div className={`p-3 bg-gradient-to-br ${stat.bgGradient} rounded-xl group-hover:scale-110 transition-transform duration-300`}>
              {stat.icon}
            </div>
            <div className="ml-4">
              <p className="text-sm font-semibold text-gray-600 mb-1 group-hover:text-gray-800 transition-colors duration-300">
                {stat.title}
              </p>
              <p className={`text-2xl font-bold bg-gradient-to-r ${stat.textGradient} bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300`}>
                {stat.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatsCards;
