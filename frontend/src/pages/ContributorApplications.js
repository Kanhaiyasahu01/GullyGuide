import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiUser,
  FiMail,
} from 'react-icons/fi';

/* ---------------- Glass Card ---------------- */
const GlassCard = ({ children, className = '' }) => (
  <div
    className={`
      backdrop-blur-xl bg-white/70 dark:bg-slate-900/80
      border border-white/20 dark:border-slate-700
      rounded-2xl shadow-lg dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
      transition-all
      ${className}
    `}
  >
    {children}
  </div>
);

const ContributorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/contributor/applications', {
        params: { status: filter === 'all' ? undefined : filter },
      });
      setApplications(res.data);
    } catch (error) {
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (applicationId, action) => {
    try {
      await api.patch(
        `/contributor/applications/${applicationId}/review`,
        { action }
      );
      toast.success(
        `Application ${
          action === 'approve' ? 'approved' : 'rejected'
        } successfully`
      );
      fetchApplications();
    } catch (error) {
      toast.error(
        error.response?.data?.error || 'Failed to review application'
      );
    }
  };

  return (
    /* 🔥 pt-24 FIXES NAVBAR OVERLAP */
    <div className="min-h-screen pt-24 px-4 pb-10 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#020617] dark:to-[#020617]">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Contributor Applications
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Review and manage contributor verification requests
          </p>
        </div>

        {/* Filters */}
        <GlassCard className="mb-8 p-3 sticky top-28 z-10">
          <div className="flex flex-wrap gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-5 py-2 rounded-full font-medium capitalize transition-all
                  ${
                    filter === status
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : 'bg-white/60 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }
                `}
              >
                {status}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Content */}
        {loading ? (
          <GlassCard className="p-12 text-center">
            <p className="text-slate-600 dark:text-slate-400">
              Loading applications...
            </p>
          </GlassCard>
        ) : applications.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <p className="text-slate-600 dark:text-slate-400">
              No applications found
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-5">
            {applications.map((app) => (
              <GlassCard
                key={app._id}
                className="p-6 hover:scale-[1.01]"
              >
                {/* Top */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <FiUser className="text-slate-500" />
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {app.userId?.name || 'Unknown User'}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold
                          ${
                            app.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : app.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }
                        `}
                      >
                        {app.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <FiMail />
                      <span>{app.userId?.email || 'No email'}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  {app.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleReview(app._id, 'approve')
                        }
                        className="flex items-center gap-2 px-4 py-2 rounded-lg
                          bg-green-600 text-white hover:bg-green-700
                          shadow-lg shadow-green-500/30 transition"
                      >
                        <FiCheckCircle />
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          handleReview(app._id, 'reject')
                        }
                        className="flex items-center gap-2 px-4 py-2 rounded-lg
                          bg-red-600 text-white hover:bg-red-700
                          shadow-lg shadow-red-500/30 transition"
                      >
                        <FiXCircle />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {/* Reason */}
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Reason
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 bg-white/50 dark:bg-slate-800/60 p-3 rounded-lg">
                    {app.reason}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap justify-between items-center text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <FiClock />
                    <span>
                      Applied:{' '}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {app.reviewedAt && (
                    <span>
                      Reviewed:{' '}
                      {new Date(app.reviewedAt).toLocaleDateString()}
                      {app.reviewedBy &&
                        ` by ${app.reviewedBy.name}`}
                    </span>
                  )}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContributorApplications;
