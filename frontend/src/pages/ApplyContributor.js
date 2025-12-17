import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';

const ApplyContributor = () => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState(null);
  const [fetchingStatus, setFetchingStatus] = useState(true);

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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Apply for Verified Contributor
          </h1>
          <p className="text-gray-600 mb-8">
            Verified contributors can post content without requiring admin approval.
          </p>

          {application ? (
            <div className="mb-8">
              <div className={`border-l-4 p-4 rounded ${
                application.status === 'pending' 
                  ? 'bg-yellow-50 border-yellow-400'
                  : application.status === 'approved'
                  ? 'bg-green-50 border-green-400'
                  : 'bg-red-50 border-red-400'
              }`}>
                <div className="flex items-center mb-2">
                  {application.status === 'pending' && (
                    <>
                      <FiClock className="text-yellow-600 mr-2" />
                      <span className="font-semibold text-yellow-800">Application Pending</span>
                    </>
                  )}
                  {application.status === 'approved' && (
                    <>
                      <FiCheckCircle className="text-green-600 mr-2" />
                      <span className="font-semibold text-green-800">Application Approved</span>
                    </>
                  )}
                  {application.status === 'rejected' && (
                    <>
                      <FiXCircle className="text-red-600 mr-2" />
                      <span className="font-semibold text-red-800">Application Rejected</span>
                    </>
                  )}
                </div>
                <p className="text-gray-700 text-sm mb-2">
                  <strong>Your reason:</strong> {application.reason}
                </p>
                <p className="text-gray-500 text-xs">
                  Submitted: {new Date(application.createdAt).toLocaleDateString()}
                </p>
                {application.reviewedAt && (
                  <p className="text-gray-500 text-xs">
                    Reviewed: {new Date(application.reviewedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Why do you want to become a verified contributor?
                </label>
                <textarea
                  id="reason"
                  rows={6}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Explain why you would like to become a verified contributor and how you plan to contribute to the community..."
                  required
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <h3 className="text-sm font-semibold text-blue-900 mb-2">
                  Benefits of being a verified contributor:
                </h3>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Post news, jobs, and events without waiting for approval</li>
                  <li>Help keep the community informed with timely updates</li>
                  <li>Build your reputation within the Bilaspur community</li>
                  <li>Contribute to local economic and social development</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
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
