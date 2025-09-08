import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Template1 from './pages/Template1';
import Template2 from './pages/Template2';
import Template3 from './pages/Template3';
import Portal from './pages/Portal';
import Domains from './pages/Domains';
import Templates from './pages/Templates';
import Settings from './pages/Settings';
import Music from './pages/Music';
import Admin from './pages/Admin';
import BannerManagement from './pages/BannerManagement';

// Navigation Component for the main site
function SiteNavigation() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide navigation on dashboard and login pages
  const dashboardPaths = ['/login', '/dashboard', '/domains', '/templates', '/settings', '/music', '/portal', '/admin', '/banners'];
  if (dashboardPaths.some(path => location.pathname.startsWith(path))) {
    return null;
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/90 backdrop-blur-xl shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-8">
            <a href="/home" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl shadow-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                หวยลาว
              </span>
            </a>
            <div className="hidden md:flex items-center space-x-6">
              <a href="/home" className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${location.pathname === '/home' ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:text-purple-600 hover:bg-purple-50'}`}>
                หน้าแรก
              </a>
              <a href="/dashboard" className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${location.pathname === '/dashboard' ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:text-purple-600 hover:bg-purple-50'}`}>
                จัดการโดเมน
              </a>
              <a href="/template1" className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${location.pathname.startsWith('/template') ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:text-purple-600 hover:bg-purple-50'}`}>
                เท็มเพลต
              </a>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <a href="/" className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg">
              เข้าสู่ระบบ
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="App">
        <div>
          <Routes>
            {/* Main Route - Login First */}
            <Route path="/" element={<Login />} />
            
            {/* Site Routes */}
            <Route path="/home" element={<Home />} />
            <Route path="/template1" element={<Template1 />} />
            <Route path="/template2" element={<Template2 />} />
            <Route path="/template3" element={<Template3 />} />
            
            {/* App Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/domains" element={<Domains />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/music" element={<Music />} />
            <Route path="/portal" element={<Portal />} />
            <Route path="/portal/admin" element={<Portal isAdminOverride={true} />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/banners" element={<BannerManagement />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;