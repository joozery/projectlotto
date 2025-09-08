import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Swal from 'sweetalert2';

function Admin() {
  // ===== Users (Real API) =====
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'admin' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/admin/v1/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.message === 'success') {
          setUsers(result.data || []);
        }
      } else {
        // If API fails, use localStorage as fallback
        const raw = localStorage.getItem('app-users');
        if (raw) setUsers(JSON.parse(raw));
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users');
      // Use localStorage as fallback
      try {
        const raw = localStorage.getItem('app-users');
        if (raw) setUsers(JSON.parse(raw));
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const addUser = async () => {
    if (!newUser.username || !newUser.email || !newUser.password) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกข้อมูลให้ครบถ้วน',
        confirmButtonText: 'ตกลง'
      });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/admin/v1/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: newUser.username,
          email: newUser.email,
          password: newUser.password,
          role: newUser.role,
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.message === 'User created successfully') {
        await fetchUsers(); // Refresh user list
        setNewUser({ username: '', email: '', password: '', role: 'admin' });
        Swal.fire({
          icon: 'success',
          title: 'สำเร็จ!',
          text: 'เพิ่มผู้ใช้สำเร็จ',
          confirmButtonText: 'ตกลง'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาด',
          text: result.message || 'เกิดข้อผิดพลาดในการเพิ่มผู้ใช้',
          confirmButtonText: 'ตกลง'
        });
      }
    } catch (err) {
      console.error('Error adding user:', err);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ API',
        confirmButtonText: 'ตกลง'
      });
      
      // Fallback to localStorage
      const exists = users.some(u => u.email === newUser.email);
      if (exists) {
        Swal.fire({
          icon: 'warning',
          title: 'อีเมลซ้ำ',
          text: 'อีเมลนี้ถูกใช้แล้ว',
          confirmButtonText: 'ตกลง'
        });
        return;
      }
      const entry = {
        id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        created_at: new Date().toISOString(),
      };
      const updatedUsers = [entry, ...users];
      setUsers(updatedUsers);
      localStorage.setItem('app-users', JSON.stringify(updatedUsers));
      setNewUser({ username: '', email: '', password: '', role: 'admin' });
    } finally {
      setLoading(false);
    }
  };

  const removeUser = async (id) => {
    const result = await Swal.fire({
      title: 'คุณแน่ใจหรือไม่?',
      text: 'คุณต้องการลบผู้ใช้นี้หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'ใช่, ลบเลย!',
      cancelButtonText: 'ยกเลิก'
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/admin/v1/users/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (response.ok && result.message === 'User deleted successfully') {
        await fetchUsers(); // Refresh user list
        Swal.fire({
          icon: 'success',
          title: 'ลบสำเร็จ!',
          text: 'ลบผู้ใช้สำเร็จ',
          confirmButtonText: 'ตกลง'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาด',
          text: result.message || 'เกิดข้อผิดพลาดในการลบผู้ใช้',
          confirmButtonText: 'ตกลง'
        });
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ API',
        confirmButtonText: 'ตกลง'
      });
      
      // Fallback to localStorage
      const updatedUsers = users.filter(u => u.id !== id);
      setUsers(updatedUsers);
      localStorage.setItem('app-users', JSON.stringify(updatedUsers));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (id) => {
    const newPassword = Math.random().toString(36).slice(-10);
    
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/admin/v1/users/${id}/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          new_password: newPassword,
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.message === 'Password reset successfully') {
        Swal.fire({
          icon: 'success',
          title: 'รีเซ็ตรหัสผ่านสำเร็จ!',
          html: `รหัสผ่านใหม่: <strong>${newPassword}</strong>`,
          confirmButtonText: 'ตกลง'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาด',
          text: result.message || 'เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน',
          confirmButtonText: 'ตกลง'
        });
      }
    } catch (err) {
      console.error('Error resetting password:', err);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ API',
        confirmButtonText: 'ตกลง'
      });
      
      // Fallback to localStorage
      const updatedUsers = users.map(u => u.id === id ? { ...u, password: newPassword } : u);
      setUsers(updatedUsers);
      localStorage.setItem('app-users', JSON.stringify(updatedUsers));
      Swal.fire({
        icon: 'success',
        title: 'รีเซ็ตรหัสผ่านสำเร็จ!',
        html: `รหัสผ่านใหม่: <strong>${newPassword}</strong>`,
        confirmButtonText: 'ตกลง'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">User Admin</h1>
          <p className="text-slate-600 mt-1">จัดการผู้ใช้และสิทธิ์การเข้าถึงระบบหลังบ้าน</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create User Form */}
          <div className="lg:col-span-1 bg-white border rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">เพิ่มผู้ใช้ใหม่</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input 
                  type="text"
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={newUser.username} 
                  onChange={e=>setNewUser({...newUser, username:e.target.value})} 
                  placeholder="admin"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  type="email"
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={newUser.email} 
                  onChange={e=>setNewUser({...newUser, email:e.target.value})} 
                  placeholder="admin@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                  type="password"
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={newUser.password} 
                  onChange={e=>setNewUser({...newUser, password:e.target.value})} 
                  placeholder="********"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                <select 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={newUser.role} 
                  onChange={e=>setNewUser({...newUser, role:e.target.value})}
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              <button 
                onClick={addUser} 
                disabled={loading}
                className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium disabled:bg-indigo-400 disabled:cursor-not-allowed"
              >
                {loading ? 'กำลังเพิ่ม...' : 'เพิ่มผู้ใช้'}
              </button>
            </div>
          </div>

          {/* User List */}
          <div className="lg:col-span-2 bg-white border rounded-lg shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold">รายชื่อผู้ใช้ ({users.length} คน)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Username</th>
                    <th className="p-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Email</th>
                    <th className="p-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Role</th>
                    <th className="p-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Created</th>
                    <th className="p-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        <div className="flex flex-col items-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-2"></div>
                          กำลังโหลดข้อมูล...
                        </div>
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        <div className="flex flex-col items-center">
                          <svg className="h-12 w-12 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                          ยังไม่มีผู้ใช้ในระบบ
                        </div>
                      </td>
                    </tr>
                  ) : users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 text-sm font-medium text-slate-900">{u.username}</td>
                      <td className="p-4 text-sm text-slate-600">{u.email}</td>
                      <td className="p-4 text-sm">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.role==='admin' ? 'bg-purple-100 text-purple-800' : 
                          u.role==='editor' ? 'bg-blue-100 text-blue-800' : 
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-500">
                        {new Date(u.created_at || u.createdAt).toLocaleDateString('th-TH')}
                      </td>
                      <td className="p-4 space-x-2">
                        <button 
                          onClick={()=>resetPassword(u.id)} 
                          disabled={loading}
                          className="px-3 py-1 rounded-md border border-slate-300 text-sm hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Reset Password
                        </button>
                        <button 
                          onClick={()=>removeUser(u.id)} 
                          disabled={loading}
                          className="px-3 py-1 rounded-md border border-red-300 bg-red-50 text-red-700 text-sm hover:bg-red-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Admin;