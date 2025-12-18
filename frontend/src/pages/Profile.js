import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiShield, FiCheckCircle, FiClock } from 'react-icons/fi';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (!token || !userData) {
        toast.error('Please login to view your profile');
        navigate('/login');
        return;
      }

      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      admin: 'bg-red-100 text-red-800 border-red-300',
      verified_contributor: 'bg-blue-100 text-blue-800 border-blue-300',
      employer: 'bg-green-100 text-green-800 border-green-300',
      normal: 'bg-gray-100 text-gray-800 border-gray-300'
    };
    return badges[role] || badges.normal;
  };

  const getRoleIcon = (role) => {
    if (role === 'admin') return '👑';
    if (role === 'verified_contributor') return '✓';
    if (role === 'employer') return '💼';
    return '👤';
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: 'Admin',
      verified_contributor: 'Verified Contributor',
      employer: 'Employer',
      normal: 'Normal User'
    };
    return labels[role] || 'User';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-600 dark:text-gray-400">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-600 dark:text-gray-400">User not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-cyan-50 to-emerald-50 dark:from-gray-900 dark:via-gray-950 dark:to-black py-12 px-4 sm:px-6 lg:px-8 pt-24">
      <div className="max-w-3xl mx-auto">
        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Header with gradient */}
          <div className="h-32 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 relative">
            <div className="absolute -bottom-16 left-8">
              <div className="w-32 h-32 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg border-4 border-white dark:border-gray-800">
                <span className="text-6xl">{getRoleIcon(user.role)}</span>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-20 pb-8 px-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {user.name}
                </h1>
                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadge(user.role)}`}>
                  <FiShield />
                  {getRoleLabel(user.role)}
                </span>
              </div>
            </div>

            {/* User Information */}
            <div className="space-y-4 mt-8">
              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <FiMail className="text-indigo-600 dark:text-indigo-400" size={20} />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Email Address</span>
                </div>
                <p className="text-gray-900 dark:text-white ml-8">{user.email}</p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <FiShield className="text-indigo-600 dark:text-indigo-400" size={20} />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Account Role</span>
                </div>
                <p className="text-gray-900 dark:text-white ml-8">{getRoleLabel(user.role)}</p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  {user.status === 'active' ? (
                    <FiCheckCircle className="text-green-600 dark:text-green-400" size={20} />
                  ) : (
                    <FiClock className="text-red-600 dark:text-red-400" size={20} />
                  )}
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Account Status</span>
                </div>
                <p className="text-gray-900 dark:text-white ml-8 capitalize">
                  {user.status}
                  {user.status === 'active' && (
                    <span className="ml-2 text-green-600 dark:text-green-400">✓</span>
                  )}
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <FiClock className="text-indigo-600 dark:text-indigo-400" size={20} />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Member Since</span>
                </div>
                <p className="text-gray-900 dark:text-white ml-8">
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Role Benefits */}
            <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
                Your Role Benefits
              </h3>
              <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                {user.role === 'admin' && (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Full access to admin panel and all features</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Manage users, content, and applications</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Post content without approval</span>
                    </li>
                  </>
                )}
                {user.role === 'verified_contributor' && (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Post news, jobs, and events without approval</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Help keep the community informed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Verified badge on your posts</span>
                    </li>
                  </>
                )}
                {user.role === 'employer' && (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Post job opportunities</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>View job applications</span>
                    </li>
                  </>
                )}
                {user.role === 'normal' && (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Browse and interact with content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Apply for jobs and events</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 mt-0.5">✓</span>
                      <span>Apply to become a verified contributor</span>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
