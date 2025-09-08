import React, { useState, useEffect } from 'react';

// Helper component for the number spheres
const NumberSphere = ({ number }) => (
  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 shadow-lg border border-gray-400">
    <span className="text-4xl font-bold text-gray-800">{number}</span>
  </div>
);

// Helper component for the rectangular number boxes
const NumberBox = ({ number, className = '' }) => (
  <div className={`border-2 border-black px-4 py-2 ${className}`}>
    <span className="text-xl font-bold text-gray-800 tracking-widest">{number}</span>
  </div>
);

// Local storage helpers per-domain
const loadDomainConfig = (domain) => {
  try {
    const raw = localStorage.getItem(`domain-config-en:${domain}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const saveDomainConfig = (domain, config) => {
  try {
    localStorage.setItem(`domain-config-en:${domain}`, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save domain config:', error);
  }
};

function Template2({ domain = 'localhost', isAdmin = false }) {
  // State for banners and schedule
  const [banners, setBanners] = useState({
    top: 'https://placehold.jp/1200x400.png',
    beforeDate: 'https://placehold.jp/400x80.png',
    afterDate: 'https://placehold.jp/400x100.png',
    after2ndPlace: 'https://placehold.jp/400x120.png',
    leftTop: 'https://placehold.jp/300x600.png',
    rightTop: 'https://placehold.jp/300x400.png',
    rightBottom: 'https://placehold.jp/300x400.png',
  });

  const [schedule, setSchedule] = useState({
    drawTime: '14:00',
    nextDraw: 'Next draw: Tomorrow 14:00'
  });

  // API State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiData, setApiData] = useState(null);

  // Default/fallback data
  const defaultData = {
    date: '2024-06-12 [Wed]',
    firstPlace: ['7', '1', '2', '3', '3'],
    secondPlace: ['3', '5', '0', '7', '0'],
    thirdPlace: ['70905', '08221', '80817'],
    special: ['33841', '53068', '99107', '43386', '48084', '67740', '31148', '99409'],
    consulation: ['03', '30', '18', '41'],
  };

  // History data
  const [historyData, setHistoryData] = useState([
    { date: '2024-06-11', firstPlace: '12345', secondPlace: '67890' },
    { date: '2024-06-10', firstPlace: '54321', secondPlace: '09876' },
    { date: '2024-06-09', firstPlace: '11111', secondPlace: '22222' },
  ]);

  // Current data (from API or default)
  const data = apiData || defaultData;

  // Fetch data from API
  const fetchLotteryData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch lottery data from backend
      const response = await fetch(`http://localhost:3001/api/template/v1/get/${domain}`);
      
      if (response.ok) {
        const result = await response.json();
        console.log('API Response:', result);
        
        if (result.message === 'success') {
          // Transform API data to match Template2 format
          const transformedData = transformApiDataToTemplate2(result);
          setApiData(transformedData);
          
          // Update history if available
          if (result.lottos_history && result.lottos_history.length > 0) {
            const historyTransformed = transformHistoryData(result.lottos_history);
            setHistoryData(historyTransformed);
          }
        }
      } else {
        throw new Error(`API request failed with status: ${response.status}`);
      }
    } catch (err) {
      console.error('Error fetching lottery data:', err);
      setError(err.message);
      // Use default data as fallback
    } finally {
      setLoading(false);
    }
  };

  // Transform API data to Template2 format
  const transformApiDataToTemplate2 = (apiResult) => {
    const lottos = apiResult.lottos || [];
    
    // Create arrays for different positions
    const firstPlace = [];
    const secondPlace = [];
    
    // Map lottos data to template format
    lottos.forEach(lotto => {
      if (lotto.name === '1') firstPlace[0] = lotto.value || '0';
      if (lotto.name === '2') firstPlace[1] = lotto.value || '0';
      if (lotto.name === '3') firstPlace[2] = lotto.value || '0';
      if (lotto.name === '4') firstPlace[3] = lotto.value || '0';
      if (lotto.name === '5') firstPlace[4] = lotto.value || '0';
    });

    // Fill empty positions with '0'
    while (firstPlace.length < 5) firstPlace.push('0');
    while (secondPlace.length < 5) secondPlace.push('0');

    return {
      date: new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit',
        weekday: 'short'
      }),
      firstPlace,
      secondPlace: ['3', '5', '0', '7', '0'], // Default for now
      thirdPlace: ['70905', '08221', '80817'], // Default for now
      special: ['33841', '53068', '99107', '43386'], // Default for now
      consulation: ['03', '30', '18', '41'], // Default for now
    };
  };

  // Transform history data
  const transformHistoryData = (historyArray) => {
    return historyArray.slice(0, 3).map(item => ({
      date: new Date(item.update_date || item.UpdateDate).toLocaleDateString(),
      firstPlace: item.value || '00000',
      secondPlace: '00000' // Default for now
    }));
  };

  // Load domain configuration on mount
  useEffect(() => {
    const config = loadDomainConfig(domain);
    if (config) {
      if (config.banners) setBanners(prev => ({ ...prev, ...config.banners }));
      if (config.schedule) setSchedule(prev => ({ ...prev, ...config.schedule }));
    }
    
    // Fetch lottery data
    fetchLotteryData();
  }, [domain]);

  // Save banners function
  const saveBanners = () => {
    const config = loadDomainConfig(domain) || {};
    config.banners = banners;
    config.schedule = schedule;
    saveDomainConfig(domain, config);
    alert('Banner settings saved successfully!');
  };

  // Loading component
  if (loading) {
    return (
      <div className="bg-gray-100 min-h-screen py-4 font-sans">
        <div className="w-full max-w-screen-xl mx-auto">
          <div className="flex items-center justify-center min-h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-blue-600 font-semibold">Loading lottery data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen py-4 font-sans">
      <div className="w-full max-w-screen-xl mx-auto">
        
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            <div className="flex items-center">
              <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>API Error: {error} (Using fallback data)</span>
            </div>
          </div>
        )}

        {/* Top Banner */}
        <div className="mb-4">
          <img src={banners.top} alt="Top Banner" className="w-full h-auto" />
        </div>

        <div className="flex gap-4">
          {/* Left Column */}
          <div className="flex flex-col gap-4 w-80">
            <img src={banners.leftTop} alt="Left Top Banner" className="w-full h-auto" />
          </div>

          {/* Center - Main Lottery Content */}
          <div className="flex-1 max-w-lg mx-4">
            <div className="bg-white border-2 border-blue-600 shadow-2xl rounded-lg overflow-hidden">
              {/* Header Bar */}
              <div className="h-3 bg-blue-600"></div>

              <div className="p-4">
                {/* Schedule Info */}
                <div className="text-center mb-3 p-2 bg-blue-50 rounded">
                  <p className="text-sm text-blue-700 font-semibold">{schedule.nextDraw}</p>
                </div>

                {/* Banner before Date */}
                <div className="mb-3">
                  <img src={banners.beforeDate} alt="Banner before date" className="w-full h-auto" />
                </div>

          {/* Date Selector */}
          <div className="flex justify-between items-center my-2">
            <button className="text-2xl font-bold">&#9664;</button>
            <div className="border-2 border-black px-4 py-1">
              <span className="font-semibold text-lg">{data.date}</span>
            </div>
            <button className="text-2xl font-bold">&#9654;</button>
          </div>

          {/* Banner after Date */}
          <div className="my-3">
            <img src={banners.afterDate} alt="Banner after date" className="w-full h-auto" />
          </div>


          {/* 1st Place */}
          <section className="text-center my-5">
            <h2 className="text-xl font-bold mb-3">1st place</h2>
            <div className="flex justify-center space-x-2">
              {data.firstPlace.map((num, i) => <NumberSphere key={i} number={num} />)}
            </div>
          </section>

          {/* 2nd Place */}
          <section className="text-center my-5">
            <h2 className="text-xl font-bold mb-3">2nd place</h2>
            <div className="flex justify-center space-x-2">
              {data.secondPlace.map((num, i) => <NumberSphere key={i} number={num} />)}
            </div>
          </section>

          {/* Banner after 2nd Place */}
          <div className="my-3">
            <img src={banners.after2ndPlace} alt="Banner after 2nd place" className="w-full h-auto" />
          </div>


          {/* 3rd Place */}
          <section className="text-center my-5">
            <h2 className="text-xl font-bold mb-3">3rd place</h2>
            <div className="flex justify-center flex-wrap gap-2">
              {data.thirdPlace.map((num, i) => <NumberBox key={i} number={num} />)}
            </div>
          </section>

          {/* Special */}
          <section className="text-center my-5">
            <h2 className="text-xl font-bold mb-3">Special</h2>
            <div className="flex justify-center flex-wrap gap-2">
              {data.special.map((num, i) => <NumberBox key={i} number={num} />)}
            </div>
          </section>

                {/* Consulation */}
                <section className="text-center my-5">
                  <h2 className="text-xl font-bold mb-3">Consulation</h2>
                  <div className="flex justify-center flex-wrap gap-2">
                    {data.consulation.map((num, i) => <NumberBox key={i} number={num} className="px-6" />)}
                  </div>
                </section>

                {/* Admin Controls */}
                {isAdmin && (
                  <div className="mt-6 p-4 border-t-2 border-dashed border-blue-300 bg-blue-50 rounded">
                    <h3 className="font-bold text-blue-700 mb-3 text-sm">Admin: Banner Management</h3>
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-blue-600 font-medium mb-1">Top Banner:</label>
                        <input 
                          className="w-full border rounded p-2 text-xs" 
                          value={banners.top}
                          onChange={(e) => setBanners(prev => ({ ...prev, top: e.target.value }))}
                          placeholder="Top banner URL"
                        />
                      </div>
                      <div>
                        <label className="block text-blue-600 font-medium mb-1">Left Banner:</label>
                        <input 
                          className="w-full border rounded p-2 text-xs" 
                          value={banners.leftTop}
                          onChange={(e) => setBanners(prev => ({ ...prev, leftTop: e.target.value }))}
                          placeholder="Left banner URL"
                        />
                      </div>
                      <div>
                        <label className="block text-blue-600 font-medium mb-1">Right Top Banner:</label>
                        <input 
                          className="w-full border rounded p-2 text-xs" 
                          value={banners.rightTop}
                          onChange={(e) => setBanners(prev => ({ ...prev, rightTop: e.target.value }))}
                          placeholder="Right top banner URL"
                        />
                      </div>
                      <div>
                        <label className="block text-blue-600 font-medium mb-1">Draw Time:</label>
                        <input 
                          className="w-full border rounded p-2 text-xs" 
                          value={schedule.drawTime}
                          onChange={(e) => setSchedule(prev => ({ ...prev, drawTime: e.target.value, nextDraw: `Next draw: Tomorrow ${e.target.value}` }))}
                          placeholder="14:00"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={saveBanners}
                          className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition"
                        >
                          Save Settings
                        </button>
                        <button 
                          onClick={fetchLotteryData}
                          disabled={loading}
                          className="flex-1 px-3 py-2 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition disabled:bg-gray-400"
                        >
                          {loading ? 'Loading...' : 'Refresh Data'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Footer line */}
              <hr className="border-t-2 border-blue-600 mt-4"/>
            </div>

            {/* History Table */}
            <div className="mt-4 bg-white border-2 border-blue-600 rounded-lg overflow-hidden">
              <div className="bg-blue-600 text-white p-2">
                <h3 className="font-bold text-center">Recent Results</h3>
              </div>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-blue-100">
                    <th className="border border-blue-300 p-2 text-sm font-bold">Date</th>
                    <th className="border border-blue-300 p-2 text-sm font-bold">1st Place</th>
                    <th className="border border-blue-300 p-2 text-sm font-bold">2nd Place</th>
                  </tr>
                </thead>
                <tbody>
                  {historyData.map((row, index) => (
                    <tr key={index} className="hover:bg-blue-50">
                      <td className="border border-blue-300 p-2 text-center text-sm">{row.date}</td>
                      <td className="border border-blue-300 p-2 text-center text-sm font-bold text-blue-700">{row.firstPlace}</td>
                      <td className="border border-blue-300 p-2 text-center text-sm font-bold text-blue-700">{row.secondPlace}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 w-80">
            <img src={banners.rightTop} alt="Right Top Banner" className="w-full h-auto" />
            <img src={banners.rightBottom} alt="Right Bottom Banner" className="w-full h-auto" />
          </div>

        </div>
      </div>
    </div>
  );
}

export default Template2;
