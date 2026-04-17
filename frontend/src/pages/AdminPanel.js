import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import AdminDashboard from '../components/AdminDashboard';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({});
  const [users, setUsers] = useState([]);
  const [pendingNews, setPendingNews] = useState([]);
  const [pendingJobs, setPendingJobs] = useState([]);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [pendingShops, setPendingShops] = useState([]);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  
  // Loading states
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState({});

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#020617',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(56,189,248,0.18), rgba(2,6,23,0.98) 20%), radial-gradient(circle at 14% 25%, rgba(168,85,247,0.16), transparent 18%), radial-gradient(circle at 82% 12%, rgba(34,211,238,0.14), transparent 16%), linear-gradient(to bottom right, #020617, #04121f)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }), [cursorPos]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - top) / height) * 100));
    setCursorPos({ x, y });
  };

  // Check if user is admin
  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('authToken');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }
    
    try {
      const userData = JSON.parse(userStr);
      if (userData.role !== 'admin') {
        toast.error('You do not have admin access');
        navigate('/');
        return;
      }
      loadAllData();
    } catch (e) {
      console.error('Error parsing user data:', e);
      navigate('/login');
    }
  }, [navigate]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const results = await Promise.all([
        fetchDashboard().catch(e => console.log('Dashboard error:', e)),
        fetchUsers().catch(e => console.log('Users error:', e)),
        fetchPendingNews().catch(e => console.log('News error:', e)),
        fetchPendingJobs().catch(e => console.log('Jobs error:', e)),
        fetchPendingEvents().catch(e => console.log('Events error:', e)),
        fetchPendingShops().catch(e => console.log('Shops error:', e))
      ]);
      toast.success('Admin data loaded successfully');
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setDashboardData(res.data);
      console.log('Dashboard data:', res.data);
    } catch (err) {
      console.error('Error fetching dashboard:', err?.response?.data || err.message);
      throw err;
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
      console.log('Users:', res.data);
    } catch (err) {
      console.error('Error fetching users:', err?.response?.data || err.message);
      throw err;
    }
  };

  const fetchPendingNews = async () => {
    try {
      const res = await api.get('/admin/pending-news');
      setPendingNews(res.data);
      console.log('Pending news:', res.data);
    } catch (err) {
      console.error('Error fetching pending news:', err?.response?.data || err.message);
      throw err;
    }
  };

  const fetchPendingJobs = async () => {
    try {
      const res = await api.get('/admin/pending-jobs');
      setPendingJobs(res.data);
      console.log('Pending jobs:', res.data);
    } catch (err) {
      console.error('Error fetching pending jobs:', err?.response?.data || err.message);
      throw err;
    }
  };

  const fetchPendingEvents = async () => {
    try {
      const res = await api.get('/admin/pending-events');
      setPendingEvents(res.data);
      console.log('Pending events:', res.data);
    } catch (err) {
      console.error('Error fetching pending events:', err?.response?.data || err.message);
      throw err;
    }
  };

  const fetchPendingShops = async () => {
    try {
      const res = await api.get('/admin/pending-shops');
      setPendingShops(res.data);
      console.log('Pending shops:', res.data);
    } catch (err) {
      console.error('Error fetching pending shops:', err?.response?.data || err.message);
      throw err;
    }
  };

  const approveContent = async (type, id) => {
    setLoadingItems(prev => ({ ...prev, [id]: true }));
    try {
      if (type === 'news') await api.patch(`/admin/news/${id}/approve`);
      else if (type === 'job') await api.patch(`/admin/jobs/${id}/approve`);
      else if (type === 'event') await api.patch(`/admin/events/${id}/approve`);
      else if (type === 'shop') await api.patch(`/admin/shops/${id}/approve`);

      toast.success(`${type} approved successfully!`);
      
      // Refresh relevant data
      if (type === 'news') await fetchPendingNews();
      else if (type === 'job') await fetchPendingJobs();
      else if (type === 'event') await fetchPendingEvents();
      else if (type === 'shop') await fetchPendingShops();
      
      await fetchDashboard();
    } catch (err) {
      console.error(`Error approving ${type}:`, err);
      toast.error(`Failed to approve ${type}`);
    } finally {
      setLoadingItems(prev => ({ ...prev, [id]: false }));
    }
  };

  const manageUser = async (id, action) => {
    setLoadingItems(prev => ({ ...prev, [id]: true }));
    try {
      await api.patch(`/admin/user/${id}`, { action });
      const actionLabel = action === 'promote' ? 'promoted' : action === 'unban' ? 'unbanned' : 'updated';
      toast.success(`User ${actionLabel} successfully!`);
      await fetchUsers();
    } catch (err) {
      console.error(`Error ${action}ing user:`, err);
      toast.error(`Failed to ${action} user`);
    } finally {
      setLoadingItems(prev => ({ ...prev, [id]: false }));
    }
  };

  const removeVerifiedContributor = async (id) => {
    setLoadingItems(prev => ({ ...prev, [id]: true }));
    try {
      await api.patch(`/admin/user/${id}/remove`);
      toast.success('Verified contributor removed successfully!');
      await fetchUsers();
    } catch (err) {
      console.error('Error removing user:', err);
      toast.error('Failed to remove user');
    } finally {
      setLoadingItems(prev => ({ ...prev, [id]: false }));
    }
  };

  if (loading) {
    return (
      <div onMouseMove={handleMouseMove} className="p-4 min-h-screen relative overflow-hidden text-white" style={backgroundStyle}>
        <div className="absolute top-16 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
        <div className="relative">
          <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
          <div className="text-center py-8">
            <p className="text-white/80">Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onMouseMove={handleMouseMove} className="p-4 min-h-screen relative overflow-hidden text-white" style={backgroundStyle}>
      <div className="absolute top-16 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="relative">
        <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
        
        {/* Dashboard */}
      <div className="mb-8">
        <AdminDashboard data={dashboardData} />
      </div>

      {/* Manage Normal Users */}
      <section className="mt-8 bg-white/10 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-black/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-white">Manage Users ({users.filter(u => u.role === 'normal').length})</h2>
        {users.filter(u => u.role === 'normal').length > 0 ? (
          <div className="space-y-4">
            {users.filter(u => u.role === 'normal').map(u => (
              <div key={u._id} className="bg-white/10 p-4 rounded-2xl border-l-4 border-blue-500/30">
                <p className="mb-2 text-white"><strong>Name:</strong> {u.name}</p>
                <p className="mb-2 text-white"><strong>Role:</strong> <span className="bg-blue-100/20 px-2 py-1 rounded text-sm text-white">{u.role}</span></p>
                <p className="mb-3 text-white"><strong>Status:</strong> <span className={`px-2 py-1 rounded text-sm ${u.status === 'banned' ? 'bg-red-100/20 text-red-200' : 'bg-green-100/20 text-green-200'}`}>{u.status}</span></p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => manageUser(u._id, 'promote')}
                    disabled={loadingItems[u._id] || u.status === 'banned'}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition disabled:opacity-50"
                  >
                    {loadingItems[u._id] ? 'Loading...' : 'Promote'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No users to manage</p>
        )}
      </section>

      {/* Manage Verified Contributors */}
      <section className="mt-8 bg-white/10 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-black/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-white">Verified Contributors ({users.filter(u => u.role === 'verified_contributor').length})</h2>
        {users.filter(u => u.role === 'verified_contributor').length > 0 ? (
          <div className="space-y-4">
            {users.filter(u => u.role === 'verified_contributor').map(u => (
              <div key={u._id} className="bg-white/10 p-4 rounded-2xl border-l-4 border-green-500/30">
                <p className="mb-2 text-white"><strong>Name:</strong> {u.name}</p>
                <p className="mb-2 text-white"><strong>Role:</strong> <span className="bg-green-100/20 px-2 py-1 rounded text-sm text-white">{u.role.replace('_', ' ')}</span></p>
                <p className="mb-3 text-white"><strong>Status:</strong> <span className={`px-2 py-1 rounded text-sm ${u.status === 'banned' ? 'bg-red-100/20 text-red-200' : 'bg-green-100/20 text-green-200'}`}>{u.status}</span></p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => removeVerifiedContributor(u._id)}
                    disabled={loadingItems[u._id]}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition disabled:opacity-50"
                  >
                    {loadingItems[u._id] ? 'Loading...' : 'Remove'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No verified contributors found</p>
        )}
      </section>

      {/* Pending News */}
      <section className="mt-8 bg-white/10 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-black/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-white">Pending News ({pendingNews.length})</h2>
        {pendingNews.length > 0 ? (
          <div className="space-y-4">
            {pendingNews.map(item => (
              <div key={item._id} className="bg-white/10 p-4 rounded-2xl border-l-4 border-yellow-500/30">
                <p className="font-semibold mb-2 text-white">{item.title}</p>
                <p className="text-sm text-white/70 mb-3 line-clamp-2">{item.description}</p>
                <button
                  onClick={() => approveContent('news', item._id)}
                  disabled={loadingItems[item._id]}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition disabled:opacity-50"
                >
                  {loadingItems[item._id] ? 'Approving...' : 'Approve'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No pending news</p>
        )}
      </section>

      {/* Pending Jobs */}
      <section className="mt-8 bg-white/10 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-black/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-white">Pending Jobs ({pendingJobs.length})</h2>
        {pendingJobs.length > 0 ? (
          <div className="space-y-4">
            {pendingJobs.map(item => (
              <div key={item._id} className="bg-white/10 p-4 rounded-2xl border-l-4 border-purple-500/30">
                <p className="font-semibold mb-2 text-white">{item.title}</p>
                <p className="text-sm text-white/70 mb-3 line-clamp-2">{item.description}</p>
                <button
                  onClick={() => approveContent('job', item._id)}
                  disabled={loadingItems[item._id]}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition disabled:opacity-50"
                >
                  {loadingItems[item._id] ? 'Approving...' : 'Approve'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No pending jobs</p>
        )}
      </section>

      {/* Pending Events */}
      <section className="mt-8 bg-white/10 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-black/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-white">Pending Events ({pendingEvents.length})</h2>
        {pendingEvents.length > 0 ? (
          <div className="space-y-4">
            {pendingEvents.map(item => (
              <div key={item._id} className="bg-white/10 p-4 rounded-2xl border-l-4 border-pink-500/30">
                <p className="font-semibold mb-2 text-white">{item.title}</p>
                <p className="text-sm text-white/70 mb-3 line-clamp-2">{item.description}</p>
                <button
                  onClick={() => approveContent('event', item._id)}
                  disabled={loadingItems[item._id]}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition disabled:opacity-50"
                >
                  {loadingItems[item._id] ? 'Approving...' : 'Approve'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No pending events</p>
        )}
      </section>

      {/* Pending Shops */}
      <section className="mt-8 bg-white/10 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl shadow-black/20 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-white">Pending Shops ({pendingShops.length})</h2>
        {pendingShops.length > 0 ? (
          <div className="space-y-4">
            {pendingShops.map(item => (
              <div key={item._id} className="bg-white/10 p-4 rounded-2xl border-l-4 border-orange-500/30">
                <p className="font-semibold mb-2 text-white">{item.name}</p>
                <p className="text-sm text-white/70 mb-1"><strong>Category:</strong> {item.category}</p>
                <p className="text-sm text-white/70 mb-1"><strong>Address:</strong> {item.address}</p>
                <p className="text-sm text-white/70 mb-3 line-clamp-2"><strong>Description:</strong> {item.description}</p>
                <button
                  onClick={() => approveContent('shop', item._id)}
                  disabled={loadingItems[item._id]}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition disabled:opacity-50"
                >
                  {loadingItems[item._id] ? 'Approving...' : 'Approve'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No pending shops</p>
        )}
      </section>
    </div>
  </div>
  );
};

export default AdminPanel;