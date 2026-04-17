import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';

const ApplyContributor = () => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState(null);
  const [fetchingStatus, setFetchingStatus] = useState(true);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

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

  useEffect(() => {
    fetchApplicationStatus();
  }, []);

  const fetchApplicationStatus = async () => {
    try {
      const res = await api.get('/contributor/my-application');
      setApplication(res.data);
    } catch (error) {
      console.error('Error fetching application status:', error);
    } finally {
      setFetchingStatus(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error('Please provide a reason for your application');
      return;
    }

    setLoading(true);
    try {
      await api.post('/contributor/apply', { reason });
      toast.success('Application submitted successfully!');
      setReason('');
      fetchApplicationStatus();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingStatus) {
    return (
      <div onMouseMove={handleMouseMove} className="min-h-screen flex items-center justify-center relative overflow-hidden text-white" style={backgroundStyle}>
        <div className="absolute top-16 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
        <div className="relative">
          <div className="text-white/80">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 text-white" style={backgroundStyle}>
      <div className="absolute top-16 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="relative max-w-3xl mx-auto">
        <div className="bg-white/10 border border-white/10 rounded-3xl shadow-2xl shadow-black/20 p-8 backdrop-blur-xl">
          <h1 className="text-3xl font-bold text-white mb-2">
            Apply for Verified Contributor
          </h1>
          <p className="text-white/80 mb-8">
            Verified contributors can post content without requiring admin approval.
          </p>

          {application ? (
            <div className="mb-8">
              <div className={`border-l-4 p-4 rounded ${
                application.status === 'pending' 
                  ? 'bg-yellow-400/20 border-yellow-400 text-yellow-200'
                  : application.status === 'approved'
                  ? 'bg-green-400/20 border-green-400 text-green-200'
                  : 'bg-red-400/20 border-red-400 text-red-200'
              }`}>
                <div className="flex items-center mb-2">
                  {application.status === 'pending' && (
                    <>
                      <FiClock className="text-yellow-300 mr-2" />
                      <span className="font-semibold text-yellow-200">Application Pending</span>
                    </>
                  )}
                  {application.status === 'approved' && (
                    <>
                      <FiCheckCircle className="text-green-300 mr-2" />
                      <span className="font-semibold text-green-200">Application Approved</span>
                    </>
                  )}
                  {application.status === 'rejected' && (
                    <>
                      <FiXCircle className="text-red-300 mr-2" />
                      <span className="font-semibold text-red-200">Application Rejected</span>
                    </>
                  )}
                </div>
                <p className="text-white/90 text-sm mb-2">
                  <strong>Your reason:</strong> {application.reason}
                </p>
                <p className="text-white/70 text-xs">
                  Submitted: {new Date(application.createdAt).toLocaleDateString()}
                </p>
                {application.reviewedAt && (
                  <p className="text-white/70 text-xs">
                    Reviewed: {new Date(application.reviewedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-white mb-2">
                  Why do you want to become a verified contributor?
                </label>
                <textarea
                  id="reason"
                  rows={6}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 border border-white/30 bg-white/20 rounded-md shadow-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50"
                  placeholder="Explain why you would like to become a verified contributor and how you plan to contribute to the community..."
                  required
                />
              </div>

              <div className="bg-white/10 border border-white/25 rounded-md p-4 backdrop-blur-sm">
                <h3 className="text-sm font-semibold text-white mb-2">
                  Benefits of being a verified contributor:
                </h3>
                <ul className="text-sm text-white/80 space-y-1 list-disc list-inside">
                  <li>Post news, jobs, and events without waiting for approval</li>
                  <li>Help keep the community informed with timely updates</li>
                  <li>Build your reputation within the GullyGuide community</li>
                  <li>Contribute to local economic and social development</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white py-3 px-4 rounded-md font-medium hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyContributor;

