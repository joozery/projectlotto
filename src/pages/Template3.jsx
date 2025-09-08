import React, { useState, useEffect } from 'react';

// Local storage helpers per-domain
const loadDomainConfig = (domain) => {
  try {
    const raw = localStorage.getItem(`domain-config-vn:${domain}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const saveDomainConfig = (domain, config) => {
  try {
    localStorage.setItem(`domain-config-vn:${domain}`, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save domain config:', error);
  }
};

function Template3({ domain = 'localhost', isAdmin = false }) {
  // State for banners and schedule
  const [banners, setBanners] = useState({
    top: 'https://placehold.jp/1200x400.png',
    leftTop: 'https://placehold.jp/300x1000.png',
    leftBottom: 'https://placehold.jp/300x400.png',
    rightTop: 'https://placehold.jp/600x400.png',
    rightMiddle: 'https://placehold.jp/600x400.png',
    rightBottom: 'https://placehold.jp/600x400.png',
  });

  const [schedule, setSchedule] = useState({
    drawTime: '16:30',
    nextDraw: 'Kỳ quay tiếp theo: Ngày mai 16:30'
  });

  // API State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiLotteryData, setApiLotteryData] = useState(null);

  // Default Vietnamese lottery results data
  const defaultLotteryData = {
    date: '2024-06-12',
    results: [
      { label: 'Giải ĐB', numbers: ['00000'], highlight: true },
      { label: 'Giải nhất', numbers: ['00000'] },
      { label: 'Giải nhì', numbers: ['44983', '08501'] },
      { label: 'Giải ba', numbers: ['89763', '08758', '01711', '90226', '72013', '86396'] },
      { label: 'Giải tư', numbers: ['69550', '06427', '95066', '78334'] },
      { label: 'Giải năm', numbers: ['2339', '6761', '4662', '9657', '4800', '4426'] },
      { label: 'Giải sáu', numbers: ['473', '866', '277'] },
      { label: 'Giải bảy', numbers: ['74', '49', '09', '23'], highlight: true },
    ]
  };

  // Current lottery data (from API or default)
  const lotteryData = apiLotteryData || defaultLotteryData;

  // History data - extended
  const [historyData, setHistoryData] = useState([
    { date: '2024-06-11', giaiDB: '12345', giaiNhat: '67890', giaiBay: '11' },
    { date: '2024-06-10', giaiDB: '54321', giaiNhat: '09876', giaiBay: '22' },
    { date: '2024-06-09', giaiDB: '11111', giaiNhat: '22222', giaiBay: '33' },
    { date: '2024-06-08', giaiDB: '99999', giaiNhat: '88888', giaiBay: '44' },
  ]);

  // Fetch data from API
  const fetchLotteryData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch lottery data from backend
      const response = await fetch(`http://localhost:3001/api/template/v1/get/${domain}`);
      
      if (response.ok) {
        const result = await response.json();
        console.log('API Response (Template3):', result);
        
        if (result.message === 'success') {
          // Transform API data to match Template3 format
          const transformedData = transformApiDataToTemplate3(result);
          setApiLotteryData(transformedData);
          
          // Update history if available
          if (result.lottos_history && result.lottos_history.length > 0) {
            const historyTransformed = transformHistoryDataVN(result.lottos_history);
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

  // Transform API data to Template3 format
  const transformApiDataToTemplate3 = (apiResult) => {
    const lottos = apiResult.lottos || [];
    
    // Create Vietnamese lottery format
    const results = [
      { label: 'Giải ĐB', numbers: ['00000'], highlight: true },
      { label: 'Giải nhất', numbers: ['00000'] },
      { label: 'Giải nhì', numbers: ['44983', '08501'] },
      { label: 'Giải ba', numbers: ['89763', '08758', '01711', '90226', '72013', '86396'] },
      { label: 'Giải tư', numbers: ['69550', '06427', '95066', '78334'] },
      { label: 'Giải năm', numbers: ['2339', '6761', '4662', '9657', '4800', '4426'] },
      { label: 'Giải sáu', numbers: ['473', '866', '277'] },
      { label: 'Giải bảy', numbers: ['74', '49', '09', '23'], highlight: true },
    ];

    // Map API data to Giải ĐB (Special Prize)
    if (lottos.length >= 5) {
      const giaiDB = lottos.slice(0, 5).map(lotto => lotto.value || '0').join('');
      results[0].numbers = [giaiDB];
    }

    // Map to Giải nhất (First Prize) - use same data for now
    if (lottos.length >= 5) {
      const giaiNhat = lottos.slice(0, 5).map(lotto => lotto.value || '0').join('');
      results[1].numbers = [giaiNhat];
    }

    return {
      date: new Date().toLocaleDateString('vi-VN'),
      results
    };
  };

  // Transform history data for Vietnamese format
  const transformHistoryDataVN = (historyArray) => {
    return historyArray.slice(0, 4).map(item => ({
      date: new Date(item.update_date || item.UpdateDate).toLocaleDateString('vi-VN'),
      giaiDB: item.value || '00000',
      giaiNhat: item.value || '00000', // Same for now
      giaiBay: (item.value || '00000').slice(-2) // Last 2 digits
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
    alert('Cài đặt banner đã được lưu thành công!');
  };

  // Loading component
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 font-sans">
        <div className="w-full max-w-screen-xl mx-auto">
          <div className="flex items-center justify-center min-h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
              <p className="text-red-600 font-semibold">Đang tải dữ liệu xổ số...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans">
      <div className="w-full max-w-screen-xl mx-auto">
        
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            <div className="flex items-center">
              <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Lỗi API: {error} (Sử dụng dữ liệu mặc định)</span>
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

          {/* Center - Lottery Table */}
          <div className="flex-1 max-w-xl mx-4">
            <div className="bg-white border-2 border-red-600 rounded-lg overflow-hidden">
              
              {/* Schedule Info */}
              <div className="text-center p-2 bg-red-50 border-b border-red-300">
                <p className="text-sm text-red-700 font-semibold">{schedule.nextDraw}</p>
              </div>

              {/* Date Header */}
              <div className="text-center p-3 bg-red-50 border-b-2 border-red-600">
                <h1 className="text-lg font-bold text-gray-800">{lotteryData.date}</h1>
              </div>

              {/* Lottery Results Table */}
              <table className="w-full border-collapse">
                <tbody>
                  {lotteryData.results.map((row, index) => (
                    <tr key={index} className="border-b border-gray-400">
                      <td className="border-r border-gray-400 p-4 w-28 text-center font-semibold bg-gray-50 text-sm">
                        {row.label}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-4 justify-center">
                          {row.numbers.map((number, numIndex) => (
                            <span 
                              key={numIndex} 
                              className={`inline-block px-4 py-2 text-center font-bold ${
                                row.highlight ? 'text-red-600 text-xl' : 'text-gray-800 text-lg'
                              }`}
                            >
                              {number}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Admin Controls */}
              {isAdmin && (
                <div className="p-4 border-t-2 border-dashed border-red-300 bg-red-50">
                  <h3 className="font-bold text-red-700 mb-3 text-sm">Admin: Quản lý Banner</h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-red-600 font-medium mb-1">Top Banner:</label>
                      <input 
                        className="w-full border rounded p-2 text-xs" 
                        value={banners.top}
                        onChange={(e) => setBanners(prev => ({ ...prev, top: e.target.value }))}
                        placeholder="Top banner URL"
                      />
                    </div>
                    <div>
                      <label className="block text-red-600 font-medium mb-1">Left Banner:</label>
                      <input 
                        className="w-full border rounded p-2 text-xs" 
                        value={banners.leftTop}
                        onChange={(e) => setBanners(prev => ({ ...prev, leftTop: e.target.value }))}
                        placeholder="Left banner URL"
                      />
                    </div>
                    <div>
                      <label className="block text-red-600 font-medium mb-1">Right Top Banner:</label>
                      <input 
                        className="w-full border rounded p-2 text-xs" 
                        value={banners.rightTop}
                        onChange={(e) => setBanners(prev => ({ ...prev, rightTop: e.target.value }))}
                        placeholder="Right top banner URL"
                      />
                    </div>
                    <div>
                      <label className="block text-red-600 font-medium mb-1">Right Middle Banner:</label>
                      <input 
                        className="w-full border rounded p-2 text-xs" 
                        value={banners.rightMiddle}
                        onChange={(e) => setBanners(prev => ({ ...prev, rightMiddle: e.target.value }))}
                        placeholder="Right middle banner URL"
                      />
                    </div>
                    <div>
                      <label className="block text-red-600 font-medium mb-1">Draw Time:</label>
                      <input 
                        className="w-full border rounded p-2 text-xs" 
                        value={schedule.drawTime}
                        onChange={(e) => setSchedule(prev => ({ ...prev, drawTime: e.target.value, nextDraw: `Kỳ quay tiếp theo: Ngày mai ${e.target.value}` }))}
                        placeholder="16:30"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={saveBanners}
                        className="flex-1 px-3 py-2 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition"
                      >
                        Lưu Cài Đặt
                      </button>
                      <button 
                        onClick={fetchLotteryData}
                        disabled={loading}
                        className="flex-1 px-3 py-2 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition disabled:bg-gray-400"
                      >
                        {loading ? 'Đang tải...' : 'Làm mới'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* History Table */}
            <div className="mt-4 bg-white border-2 border-red-600 rounded-lg overflow-hidden">
              <div className="bg-red-600 text-white p-2">
                <h3 className="font-bold text-center">Kết Quả Gần Đây</h3>
              </div>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-red-100">
                    <th className="border border-red-300 p-2 text-sm font-bold">Ngày</th>
                    <th className="border border-red-300 p-2 text-sm font-bold">Giải ĐB</th>
                    <th className="border border-red-300 p-2 text-sm font-bold">Giải Nhất</th>
                    <th className="border border-red-300 p-2 text-sm font-bold">Giải Bảy</th>
                  </tr>
                </thead>
                <tbody>
                  {historyData.map((row, index) => (
                    <tr key={index} className="hover:bg-red-50">
                      <td className="border border-red-300 p-2 text-center text-sm">{row.date}</td>
                      <td className="border border-red-300 p-2 text-center text-sm font-bold text-red-700">{row.giaiDB}</td>
                      <td className="border border-red-300 p-2 text-center text-sm font-bold text-red-700">{row.giaiNhat}</td>
                      <td className="border border-red-300 p-2 text-center text-sm font-bold text-red-700">{row.giaiBay}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 w-80">
            <img src={banners.rightTop} alt="Right Top Banner" className="w-full h-auto" />
            <img src={banners.rightMiddle} alt="Right Middle Banner" className="w-full h-auto" />
            <img src={banners.rightBottom} alt="Right Bottom Banner" className="w-full h-auto" />
          </div>

        </div>

      </div>
    </div>
  );
}

export default Template3;