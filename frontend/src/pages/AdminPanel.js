import { useEffect, useState } from 'react';
import api from '../services/api';
import AdminDashboard from '../components/AdminDashboard';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [dashboardData, setDashboardData] = useState({});
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchDashboard();
    fetchReports();
    fetchUsers();
  }, []);

  const fetchDashboard = async () => {
    const res = await api.get('/admin/dashboard');
    setDashboardData(res.data);
  };

  const fetchReports = async () => {
    const res = await api.get('/reports');
    setReports(res.data);
  };

  const fetchUsers = async () => {
    // Simulate fetching users (add backend endpoint if needed)
    setUsers([{ _id: 1, name: 'User1', role: 'normal', status: 'active' }]);
  };

  const approveContent = async (type, id) => {
    try {
      if (type === 'news') await api.patch(`/news/${id}/approve`);
      else if (type === 'job') await api.patch(`/jobs/${id}/approve`);
      else if (type === 'event') await api.patch(`/events/${id}/approve`);
      toast.success('Approved!');
    } catch (err) {
      toast.error('Error approving');
    }
  };

  const manageUser = async (id, action) => {
    try {
      await api.patch(`/admin/user/${id}`, { action });
      toast.success('User updated!');
      fetchUsers();
    } catch (err) {
      toast.error('Error updating user');
    }
  };

  const resolveReport = async (id) => {
    try {
      await api.patch(`/reports/${id}/resolve`);
      toast.success('Report resolved!');
      fetchReports();
    } catch (err) {
      toast.error('Error resolving report');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
      <AdminDashboard data={dashboardData} />
      <section className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Manage Reports</h2>
        {reports.map(r => (
          <div key={r._id} className="bg-white p-4 rounded shadow-md mb-4">
            <p>Reported: {r.itemType} - Reason: {r.reason}</p>
            <button onClick={() => resolveReport(r._id)} className="bg-green-500 text-white px-4 py-2 mr-2">Resolve</button>
          </div>
        ))}
      </section>
      <section className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Manage Users</h2>
        {users.map(u => (
          <div key={u._id} className="bg-white p-4 rounded shadow-md mb-4">
            <p>{u.name} - Role: {u.role} - Status: {u.status}</p>
            <button onClick={() => manageUser(u._id, 'promote')} className="bg-blue-500 text-white px-4 py-2 mr-2">Promote</button>
            <button onClick={() => manageUser(u._id, 'ban')} className="bg-red-500 text-white px-4 py-2">Ban</button>
          </div>
        ))}
      </section>
      {/* Add sections for approving pending content */}
    </div>
  );
};

export default AdminPanel;