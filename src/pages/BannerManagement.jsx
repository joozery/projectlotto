import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';

const BannerManagement = () => {
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('');
  const [bannerConfig, setBannerConfig] = useState({
    header: '',
    side: ['', '', ''],
    footer: '',
    popup: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load domains on component mount
  useEffect(() => {
    fetchDomains();
  }, []);

  // Load banner config when domain changes
  useEffect(() => {
    if (selectedDomain) {
      fetchBannerConfig(selectedDomain);
    }
  }, [selectedDomain]);

  const fetchDomains = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/template/v1/all/');
      if (response.ok) {
        const data = await response.json();
        console.log('API Response:', data); // Debug log
        
        // Handle different response formats
        let domainsArray = [];
        if (Array.isArray(data)) {
          domainsArray = data;
        } else if (data && Array.isArray(data.data)) {
          domainsArray = data.data;
        } else if (data && data.domains && Array.isArray(data.domains)) {
          domainsArray = data.domains;
        } else {
          console.warn('Unexpected API response format:', data);
          domainsArray = [];
        }
        
        setDomains(domainsArray);
      } else {
        console.warn('API request failed, using fallback data');
        // Fallback to mock data
        setDomains([
          { domain: 'localhost', template_id: 1 },
          { domain: '127.0.0.1', template_id: 2 },
          { domain: 'example.com', template_id: 3 }
        ]);
      }
    } catch (err) {
      console.error('Error fetching domains:', err);
      // Fallback to mock data
      setDomains([
        { domain: 'localhost', template_id: 1 },
        { domain: '127.0.0.1', template_id: 2 },
        { domain: 'example.com', template_id: 3 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBannerConfig = async (domain) => {
    try {
      setLoading(true);
      setError('');
      
      // Try to get from API first
      const response = await fetch(`http://localhost:3001/api/banners/v1/get/${domain}`);
      if (response.ok) {
        const data = await response.json();
        setBannerConfig(data);
      } else {
        // Fallback to localStorage
        const localConfig = localStorage.getItem(`domain-config:${domain}`);
        if (localConfig) {
          const config = JSON.parse(localConfig);
          setBannerConfig(config.banners || {
            header: '',
            side: ['', '', ''],
            footer: '',
            popup: ''
          });
        } else {
          setBannerConfig({
            header: '',
            side: ['', '', ''],
            footer: '',
            popup: ''
          });
        }
      }
    } catch (err) {
      console.error('Error fetching banner config:', err);
      setError('ไม่สามารถโหลดการตั้งค่าแบนเนอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  const saveBannerConfig = async () => {
    if (!selectedDomain) {
      setError('กรุณาเลือกโดเมนก่อน');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // Try to save to API first
      const response = await fetch('http://localhost:3001/api/banners/v1/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: selectedDomain,
          banners: bannerConfig
        }),
      });

      if (response.ok) {
        setSuccess('บันทึกการตั้งค่าแบนเนอร์สำเร็จ');
      } else {
        // Fallback to localStorage
        const localConfig = JSON.parse(localStorage.getItem(`domain-config:${selectedDomain}`) || '{}');
        localConfig.banners = bannerConfig;
        localStorage.setItem(`domain-config:${selectedDomain}`, JSON.stringify(localConfig));
        setSuccess('บันทึกการตั้งค่าแบนเนอร์สำเร็จ (Local Storage)');
      }
    } catch (err) {
      console.error('Error saving banner config:', err);
      // Fallback to localStorage
      try {
        const localConfig = JSON.parse(localStorage.getItem(`domain-config:${selectedDomain}`) || '{}');
        localConfig.banners = bannerConfig;
        localStorage.setItem(`domain-config:${selectedDomain}`, JSON.stringify(localConfig));
        setSuccess('บันทึกการตั้งค่าแบนเนอร์สำเร็จ (Local Storage)');
      } catch (localErr) {
        setError('ไม่สามารถบันทึกการตั้งค่าได้');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBannerChange = (type, index, value) => {
    setBannerConfig(prev => {
      if (type === 'side') {
        const newSide = [...prev.side];
        newSide[index] = value;
        return { ...prev, side: newSide };
      } else {
        return { ...prev, [type]: value };
      }
    });
  };

  const getTemplateTypeName = (templateId) => {
    switch (templateId) {
      case 1: return 'ลาว (Lao)';
      case 2: return 'อังกฤษ (English)';
      case 3: return 'เวียดนาม (Vietnamese)';
      default: return 'ไม่ระบุ';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">จัดการแบนเนอร์</h1>
              <p className="text-gray-600 mt-1">จัดการแบนเนอร์สำหรับแต่ละโดเมน</p>
            </div>
            <div className="flex items-center space-x-2">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Domain Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">เลือกโดเมน</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.isArray(domains) && domains.length > 0 ? domains.map((domain, index) => (
              <div
                key={index}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedDomain === domain.domain
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedDomain(domain.domain)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{domain.domain}</h3>
                    <p className="text-sm text-gray-500">{getTemplateTypeName(domain.template_id)}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full ${
                    selectedDomain === domain.domain ? 'bg-blue-500' : 'bg-gray-300'
                  }`} />
                </div>
              </div>
            )) : (
              <div className="col-span-full text-center py-8">
                <div className="text-gray-500">
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      กำลังโหลดโดเมน...
                    </div>
                  ) : (
                    <div>
                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7v4M5 4v4m14 7v4M5 16v4" />
                      </svg>
                      <p>ไม่พบโดเมนที่สามารถจัดการได้</p>
                      <p className="text-sm mt-2">กรุณาเพิ่มโดเมนในหน้า Dashboard ก่อน</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Banner Configuration */}
        {selectedDomain && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                การตั้งค่าแบนเนอร์สำหรับ: <span className="text-blue-600">{selectedDomain}</span>
              </h2>
              {loading && (
                <div className="flex items-center text-blue-600">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  กำลังโหลด...
                </div>
              )}
            </div>

            {/* Alert Messages */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <p className="text-green-800">{success}</p>
                </div>
              </div>
            )}

            <div className="space-y-6">
              {/* Header Banner */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  แบนเนอร์ส่วนหัว (Header Banner)
                </label>
                <input
                  type="url"
                  value={bannerConfig.header}
                  onChange={(e) => handleBannerChange('header', null, e.target.value)}
                  placeholder="https://example.com/header-banner.jpg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {bannerConfig.header && (
                  <div className="mt-2">
                    <img
                      src={bannerConfig.header}
                      alt="Header Banner Preview"
                      className="max-w-full h-20 object-cover rounded-lg border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Side Banners */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  แบนเนอร์ด้านข้าง (Side Banners)
                </label>
                {bannerConfig.side.map((banner, index) => (
                  <div key={index} className="space-y-2">
                    <label className="block text-xs text-gray-500">
                      แบนเนอร์ด้านข้างที่ {index + 1}
                    </label>
                    <input
                      type="url"
                      value={banner}
                      onChange={(e) => handleBannerChange('side', index, e.target.value)}
                      placeholder={`https://example.com/side-banner-${index + 1}.jpg`}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {banner && (
                      <div className="mt-2">
                        <img
                          src={banner}
                          alt={`Side Banner ${index + 1} Preview`}
                          className="max-w-xs h-16 object-cover rounded-lg border"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Footer Banner */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  แบนเนอร์ส่วนท้าย (Footer Banner)
                </label>
                <input
                  type="url"
                  value={bannerConfig.footer}
                  onChange={(e) => handleBannerChange('footer', null, e.target.value)}
                  placeholder="https://example.com/footer-banner.jpg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {bannerConfig.footer && (
                  <div className="mt-2">
                    <img
                      src={bannerConfig.footer}
                      alt="Footer Banner Preview"
                      className="max-w-full h-20 object-cover rounded-lg border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Popup Banner */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  แบนเนอร์ป็อปอัป (Popup Banner)
                </label>
                <input
                  type="url"
                  value={bannerConfig.popup}
                  onChange={(e) => handleBannerChange('popup', null, e.target.value)}
                  placeholder="https://example.com/popup-banner.jpg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {bannerConfig.popup && (
                  <div className="mt-2">
                    <img
                      src={bannerConfig.popup}
                      alt="Popup Banner Preview"
                      className="max-w-xs h-24 object-cover rounded-lg border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Save Button */}
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={saveBannerConfig}
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      กำลังบันทึก...
                    </div>
                  ) : (
                    'บันทึกการตั้งค่า'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">คำแนะนำการใช้งาน</h3>
          <ul className="text-blue-800 space-y-2">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              เลือกโดเมนที่ต้องการจัดการแบนเนอร์ก่อน
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              ใส่ URL ของรูปภาพแบนเนอร์ในช่องที่ต้องการ
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              ระบบจะแสดงตัวอย่างรูปภาพหากลิงก์ถูกต้อง
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              กดปุ่ม "บันทึกการตั้งค่า" เมื่อแก้ไขเสร็จสิ้น
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              การตั้งค่าจะมีผลในหน้า Portal ของโดเมนนั้นๆ
            </li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BannerManagement;
