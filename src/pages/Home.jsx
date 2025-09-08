import { useState, useEffect } from 'react';
import Portal from './Portal';

function Home() {
  const [domain, setDomain] = useState('localhost');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      setDomain(hostname);
      
      // Mock admin domains for demo
      const adminDomains = ['localhost', '127.0.0.1', 'admin.example.com'];
      setIsAdmin(adminDomains.includes(hostname));
    }
  }, []);

  if (!domain) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

  return (
    <main className="min-h-screen">
      <Portal domain={domain} isAdmin={isAdmin} />
    </main>
  );
}

export default Home;
