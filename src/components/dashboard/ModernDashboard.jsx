import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ModernDashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [newThDomain, setThNewDomain] = useState("");
  const [templateId, setTemplateId] = useState(1);
  const navigate = useNavigate();

  // Load domains from API
  useEffect(() => {
    const fetchDomains = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try API first, fallback to mock data if fails
        try {
          const response = await fetch('http://localhost:3001/api/template/v1/all/');
          if (response.ok) {
            const result = await response.json();
            if (result.message === 'success' && result.data) {
              // Transform API data to match our component structure
              const transformedData = result.data.map((item, index) => ({
                Id: String(item.Id || item.id || index + 1),
                Domain: item.Domain || item.domain,
                DomainTh: item.DomainTh || item.domain_th || '',
                TemplateId: String(item.TemplateId || item.template_id),
                Status: "active", // Default status, can be enhanced
                LastUpdated: item.UpdateTime ? new Date(item.UpdateTime).toISOString().split('T')[0] : 
                            item.update_time ? new Date(item.update_time).toISOString().split('T')[0] : 
                            new Date().toISOString().split('T')[0]
              }));
              setData(transformedData);
              console.log('✅ Loaded domains from API:', transformedData);
            } else {
              throw new Error('No data received from API');
            }
          } else {
            throw new Error(`API request failed with status: ${response.status}`);
          }
        } catch (apiError) {
          console.warn('⚠️ API failed, using mock data:', apiError.message);
          setError('Failed to connect to API, using mock data');
          // Use mock data as fallback
          await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay
          setData([
            { Id: "1", Domain: "example1.com", DomainTh: "", TemplateId: "1", Status: "active", LastUpdated: "2024-01-15" },
            { Id: "2", Domain: "example2.com", DomainTh: "", TemplateId: "2", Status: "active", LastUpdated: "2024-01-14" },
            { Id: "3", Domain: "example3.com", DomainTh: "", TemplateId: "3", Status: "inactive", LastUpdated: "2024-01-13" }
          ]);
        }
        
      } catch (err) {
        console.error('Error fetching domains:', err);
        setError(err.message);
        // Use mock data as fallback
        setData([
          { Id: "1", Domain: "example1.com", DomainTh: "", TemplateId: "1", Status: "active", LastUpdated: "2024-01-15" },
          { Id: "2", Domain: "example2.com", DomainTh: "", TemplateId: "2", Status: "active", LastUpdated: "2024-01-14" },
          { Id: "3", Domain: "example3.com", DomainTh: "", TemplateId: "3", Status: "inactive", LastUpdated: "2024-01-13" }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchDomains();
  }, []);

  const updateNewDomain = (e) => setNewDomain(e.target.value);
  const updateThDomain = (e) => setThNewDomain(e.target.value);
  const updateTemplateId = (e) => setTemplateId(Number(e.target.value));

  const addNewTemplate = async () => {
    if (newDomain && templateId) {
      try {
        // Try API first
        const response = await fetch('http://localhost:3001/api/template/v1/set', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            domain: newDomain,
            domain_th: newThDomain,
            template_id: parseInt(templateId)
          })
        });

        if (response.ok) {
          const result = await response.json();
          if (result.message === 'success') {
            console.log('✅ Domain added successfully via API!');
            // Refresh the data
            const fetchResponse = await fetch('http://localhost:3001/api/template/v1/all/');
            if (fetchResponse.ok) {
              const fetchResult = await fetchResponse.json();
              if (fetchResult.message === 'success' && fetchResult.data) {
                const transformedData = fetchResult.data.map((item, index) => ({
                  Id: String(item.Id || item.id || index + 1),
                  Domain: item.Domain || item.domain,
                  DomainTh: item.DomainTh || item.domain_th || '',
                  TemplateId: String(item.TemplateId || item.template_id),
                  Status: "active",
                  LastUpdated: item.UpdateTime ? new Date(item.UpdateTime).toISOString().split('T')[0] : 
                              item.update_time ? new Date(item.update_time).toISOString().split('T')[0] : 
                              new Date().toISOString().split('T')[0]
                }));
                setData(transformedData);
              }
            }
          } else {
            throw new Error('Failed to add domain');
          }
        } else {
          throw new Error('API request failed');
        }
        
        // Reset form after successful API call
        setNewDomain("");
        setThNewDomain("");
        setTemplateId(1);
        setShowAddForm(false);
        
      } catch (err) {
        console.error('Error adding domain:', err);
        // Still add to local state as fallback
        const newItem = {
          Id: String(data.length + 1),
          Domain: newDomain,
          DomainTh: newThDomain,
          TemplateId: String(templateId),
          Status: "active",
          LastUpdated: new Date().toISOString().split('T')[0]
        };
        setData(prev => [newItem, ...prev]);
        setNewDomain("");
        setThNewDomain("");
        setTemplateId(1);
        setShowAddForm(false);
      }
    }
  };

  const goToPortal = (domainName, admin = false) => {
    navigate(admin ? '/portal/admin' : '/portal', { state: { domain: domainName } });
  };

  const getTemplateName = (id) => {
    const templates = { 1: "Template 1 (ไทย/ลาว)", 2: "Template 2 (อังกฤษ)", 3: "Template 3 (เวียดนาม)" };
    return templates[id] || `Template ${id}`;
  };

  const getStatusBadge = (status) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status==='active' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-red-50 text-red-700 ring-red-600/20'}`}>
      <div className={`mr-1.5 h-1.5 w-1.5 rounded-full ${status==='active' ? 'bg-emerald-600' : 'bg-red-600'}`}></div>
      {status==='active' ? 'Active' : 'Inactive'}
    </span>
  );

  const filtered = useMemo(() => {
    return data.filter(row => {
      const q = query.trim().toLowerCase();
      const matchQ = !q || row.Domain.toLowerCase().includes(q) || row.Id.includes(q);
      const matchStatus = statusFilter==='all' || row.Status === statusFilter;
      return matchQ && matchStatus;
    });
  }, [data, query, statusFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-slate-600">Loading domains...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-red-800">Error loading domains: {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8 animate-fade-in-up">
        <div className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100">
              <svg className="h-4 w-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Total Domains</p>
              <p className="text-2xl font-bold text-slate-900">{data.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
              <svg className="h-4 w-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Active Domains</p>
              <p className="text-2xl font-bold text-slate-900">{data.filter(item => item.Status === "active").length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
              <svg className="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Templates Used</p>
              <p className="text-2xl font-bold text-slate-900">{new Set(data.map(item => item.TemplateId)).size}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
              <svg className="h-4 w-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Last Updated</p>
              <p className="text-2xl font-bold text-slate-900">Today</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in-up">
        {/* Header tools */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search domain..." className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"/>
            </div>
            <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="py-2 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <button onClick={()=>setShowAddForm(s=>!s)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition active:scale-[.98]">{showAddForm ? 'Close' : 'Add Domain'}</button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-yellow-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-yellow-800">{error}</span>
            </div>
          </div>
        )}

        {showAddForm && (
          <div className="mb-8 rounded-lg border bg-white p-6 shadow-sm animate-scale-in">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Domain</label>
                <input type="text" value={newDomain} onChange={updateNewDomain} className="h-9 w-full rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="example.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Thai Domain</label>
                <input type="text" value={newThDomain} onChange={updateThDomain} className="h-9 w-full rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="example-th.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Template</label>
                <select value={templateId} onChange={updateTemplateId} className="h-9 w-full rounded-md border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value={1}>Template 1 (ไทย/ลาว)</option>
                  <option value={2}>Template 2 (อังกฤษ)</option>
                  <option value={3}>Template 3 (เวียดนาม)</option>
                </select>
              </div>
              <div className="flex items-end">
                <button onClick={addNewTemplate} className="h-9 px-4 rounded-md bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition active:scale-[.98]">Add</button>
              </div>
            </div>
          </div>
        )}

        {/* Domain Table */}
        <div className="rounded-lg border bg-white shadow-sm animate-fade-in-up">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                <svg className="h-4 w-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2"/></svg>
              </div>
              <h3 className="text-lg font-medium text-slate-900">รายการโดเมน</h3>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-t bg-slate-50/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Domain</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Template</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Last Updated</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">ไม่พบโดเมนที่ตรงกับเงื่อนไข</td>
                  </tr>
                ) : filtered.map((item) => (
                  <tr key={item.Id} className="hover:bg-slate-50/50 transition hover:-translate-y-[1px]">
                    <td className="whitespace-nowrap px-6 py-4"><span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-500/10">{item.Id}</span></td>
                    <td className="whitespace-nowrap px-6 py-4"><div className="text-sm font-medium text-slate-900">{item.Domain}</div></td>
                    <td className="whitespace-nowrap px-6 py-4"><div className="text-sm text-slate-500">{getTemplateName(item.TemplateId)}</div></td>
                    <td className="whitespace-nowrap px-6 py-4">{getStatusBadge(item.Status)}</td>
                    <td className="whitespace-nowrap px-6 py-4"><div className="text-sm text-slate-500">{item.LastUpdated}</div></td>
                    <td className="whitespace-nowrap px-6 py-4 space-x-2">
                      <button onClick={() => goToPortal(item.Domain, false)} className="inline-flex items-center rounded-md text-sm border border-slate-200 bg-white hover:bg-slate-100 h-8 px-3 transition active:scale-[.98]">Portal</button>
                      <button onClick={() => goToPortal(item.Domain, true)} className="inline-flex items-center rounded-md text-sm border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 h-8 px-3 transition active:scale-[.98]">Admin</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModernDashboard;