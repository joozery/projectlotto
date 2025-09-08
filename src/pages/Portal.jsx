import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Template1 from './Template1';
import Template2 from './Template2';
import Template3 from './Template3';

// Mock data that would normally come from an API
const initialHistory = [
  { date: '2024-06-12', num5: '10572', num3: '572', num2top: '72', num2bottom: '10' },
  { date: '2024-06-11', num5: '23647', num3: '647', num2top: '47', num2bottom: '23' },
];

const latestLottoResult = {
    date: 'ງວດປະຈຳວັນທີ່ 4 ກັນຍາ 2025',
    mainNumber: '10572', // This is the number that will be animated
    time: 'ອອກຜົນເວລາ 20:30',
};

function Portal({ isAdminOverride = false }) {
  const location = useLocation();
  const [domain, setDomain] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [templateId, setTemplateId] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State to manage the lottery data
  const [history, setHistory] = useState(initialHistory);

  // Fetch template ID from API based on domain
  const fetchTemplateForDomain = async (domainName) => {
    try {
      const response = await fetch(`http://localhost:3001/api/template/v1/get/${domainName}`);
      if (response.ok) {
        const result = await response.json();
        if (result.message === 'success' && result.template_id > 0) {
          console.log(`✅ Found template ${result.template_id} for domain: ${domainName}`);
          setTemplateId(result.template_id);
          return result.template_id;
        } else {
          console.log(`⚠️ No template found for domain: ${domainName}, using default template 1`);
          setTemplateId(1);
          return 1;
        }
      } else {
        throw new Error(`API request failed with status: ${response.status}`);
      }
    } catch (err) {
      console.error('Error fetching template for domain:', err);
      setError(err.message);
      // Use default template 1 as fallback
      setTemplateId(1);
      return 1;
    }
  };

  useEffect(() => {
    const initializePortal = async () => {
      if (typeof window !== 'undefined') {
        setLoading(true);
        const hostname = window.location.hostname;
        
        // Mock admin domains for demo
        const adminDomains = ['localhost', '127.0.0.1', 'admin.example.com'];
        
        const currentDomain = location.state?.domain || hostname;
        setDomain(currentDomain);
        
        // If override is provided or path includes '/portal/admin', force admin view
        const forcedAdmin = isAdminOverride || window.location.pathname.includes('/portal/admin');
        setIsAdmin(forcedAdmin || adminDomains.includes(hostname));
        
        // Fetch template ID from API
        await fetchTemplateForDomain(currentDomain);
        
        setLoading(false);
      }
    };

    initializePortal();
  }, [location, isAdminOverride]);

  // This function will be called by Template1 when the animation is complete
  const handleAnimationEnd = (newHistoryEntry) => {
    console.log('Animation complete! Saving new result to history:', newHistoryEntry);
    // Add the new result to the top of the history list
    setHistory(prevHistory => [newHistoryEntry, ...prevHistory]);
  };

  const renderTemplate = () => {
    switch (templateId) {
      case 1:
        // Pass the required props to Template1
        return (
          <Template1 
            latestResult={latestLottoResult} 
            historyResults={history} 
            onAnimationComplete={handleAnimationEnd} 
            domain={domain}
            isAdmin={isAdmin}
          />
        );
      case 2:
        return <Template2 domain={domain} isAdmin={isAdmin} />;
      case 3:
        return <Template3 domain={domain} isAdmin={isAdmin} />;
      default:
        return (
          <Template1 
            latestResult={latestLottoResult} 
            historyResults={history} 
            onAnimationComplete={handleAnimationEnd} 
            domain={domain}
            isAdmin={isAdmin}
          />
        );
    }
  };

  if (loading || !domain) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading portal...</p>
          {domain && <p className="mt-2 text-sm text-gray-500">Domain: {domain}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Debug Info (only show in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-0 right-0 bg-black bg-opacity-75 text-white p-2 text-xs z-50">
          <div>Domain: {domain}</div>
          <div>Template: {templateId}</div>
          <div>Admin: {isAdmin ? 'Yes' : 'No'}</div>
          {error && <div className="text-red-400">Error: {error}</div>}
        </div>
      )}
      
      {/* Error Banner */}
      {error && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                API Connection Issue: {error} (Using fallback template)
              </p>
            </div>
          </div>
        </div>
      )}
      
      {renderTemplate()}
    </div>
  );
}

export default Portal;