import { useState, useEffect, useMemo } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiClock, FiUser, FiMail } from 'react-icons/fi';

const ContributorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#020617',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(56,189,248,0.2), rgba(2,6,23,0.98) 22%), radial-gradient(circle at 15% 30%, rgba(56,189,248,0.12), transparent 20%), radial-gradient(circle at 85% 15%, rgba(192,132,252,0.12), transparent 18%), linear-gradient(to bottom right, #020617, #04121f)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }), [cursorPos]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - top) / height) * 100));
    setCursorPos({ x, y });
  };

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/contributor/applications', {
        params: { status: filter === 'all' ? undefined : filter }
      });
      setApplications(res.data);
    } catch (error) {
      toast.error('Failed to fetch applications');
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (applicationId, action) => {
    try {
      await api.patch(`/contributor/applications/${applicationId}/review`, { action });
      toast.success(`Application ${action === 'approve' ? 'approved' : 'rejected'} successfully`);
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to review application');
    }
  };

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen relative overflow-hidden py-8 px-4 sm:px-6 lg:px-8 text-white" style={backgroundStyle}>
      <div className="absolute top-16 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="relative max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-4">
            Contributor Applications
          </h1>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-4">
            {['pending', 'approved', 'rejected', 'all'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-md font-medium capitalize transition ${
                  filter === status
                    ? 'bg-white/30 text-white border border-white/50'
                    : 'bg-white/10 text-white/80 hover:bg-white/20 border border-white/25'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-white/80">Loading applications...</div>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white/12 border border-white/25 rounded-lg shadow-md p-8 text-center backdrop-blur-xl">
            <p className="text-white/80">No applications found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app._id}
                className="bg-white/12 border border-white/25 rounded-lg shadow-md p-6 hover:shadow-lg transition backdrop-blur-xl"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <FiUser className="text-white/70" />
                      <span className="font-semibold text-white">
                        {app.userId?.name || 'Unknown User'}
                      </span>
                      <span
                        className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                          app.status === 'pending'
                            ? 'bg-yellow-400/20 text-yellow-200'
                            : app.status === 'approved'
                            ? 'bg-green-400/20 text-green-200'
                            : 'bg-red-400/20 text-red-200'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <FiMail className="text-gray-400" />
                      <span>{app.userId?.email || 'No email'}</span>
                    </div>
                  </div>

                  {app.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReview(app._id, 'approve')}
                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                      >
                        <FiCheckCircle />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReview(app._id, 'reject')}
                        className="flex items-center gap-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                      >
                        <FiXCircle />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <h3 className="text-sm font-medium text-white/70 mb-2">Reason:</h3>
                  <p className="text-white/75 text-sm bg-white/10 p-3 rounded-md">
                    {app.reason}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-white/50">
                  <div className="flex items-center gap-1">
                    <FiClock />
                    <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                  </div>
                  {app.reviewedAt && (
                    <div>
                      Reviewed: {new Date(app.reviewedAt).toLocaleDateString()}
                      {app.reviewedBy && ` by ${app.reviewedBy.name}`}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContributorApplications;
