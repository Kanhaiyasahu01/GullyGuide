import { useEffect, useMemo, useState } from 'react';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import { FiUser, FiMail, FiCalendar, FiMapPin } from 'react-icons/fi';

const Profile = () => {
  const { user } = useAuth();
  const [joined, setJoined] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  }, []);

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(96,165,250,0.18), rgba(7,10,21,0.98) 38%)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  }), [cursorPos]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - top) / height) * 100));
    setCursorPos({ x, y });
  };

  useEffect(() => {
    if (!user) return;
    if (user.createdAt) setJoined(new Date(user.createdAt).toLocaleDateString());
    if (['contributor', 'verified_contributor'].includes(user.role)) {
      fetchNotifications();
      fetchApplications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications');
      setApplications(res.data);
    } catch (err) {
      console.error('Error fetching applications:', err);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center relative" style={backgroundStyle}>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <FiUser className="text-6xl mb-4 text-white" />
          <div className="text-lg text-white/80">Please log in to view your profile.</div>
        </div>
      </div>
    );
  }

  const roleLabel = user.role === 'admin' ? 'Admin' : user.role === 'contributor' ? 'Contributor' : 'Explorer';
  const roleSubtitle = user.role === 'admin'
    ? 'Platform leader'
    : user.role === 'contributor'
      ? 'Local storyteller'
      : 'Community explorer';

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen pt-32 pb-12 relative overflow-hidden text-white" style={backgroundStyle}>
      <div className="pointer-events-none absolute left-0 top-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-28 h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-[2.5rem] border border-white/10 bg-slate-950/60 p-10 shadow-[0_40px_120px_-40px_rgba(15,23,42,0.55)] backdrop-blur-xl">
          <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div className="space-y-4">
              <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-200/80 ring-1 ring-white/10">
                Profile dashboard
              </span>
              <h1 className="text-5xl font-extrabold tracking-tight text-white">Hey {user.name.split(' ')[0]}, here’s your profile.</h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                Everything you need to manage your account, follow community activity, and stay focused on what matters.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Role</p>
                <p className="mt-3 text-2xl font-semibold text-white">{roleLabel}</p>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Joined</p>
                <p className="mt-3 text-2xl font-semibold text-white">{joined || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 xl:grid-cols-[360px_1fr]">
          <aside className="rounded-[2.5rem] border border-white/10 bg-white/10 p-8 shadow-[0_30px_80px_-30px_rgba(255,255,255,0.1)] backdrop-blur-xl">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-center text-white shadow-lg shadow-slate-950/30">
              <div className="absolute right-4 top-4 h-24 w-24 rounded-full bg-sky-500/20 blur-3xl" />
              <div className="relative">
                <div className="mx-auto mb-5 flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-white/10 text-5xl font-black text-white shadow-xl">
                  {user.name?.[0]?.toUpperCase() || <FiUser />}
                </div>
                <p className="text-xs uppercase tracking-[0.35em] text-slate-300">Signed in as</p>
                <h2 className="mt-3 text-3xl font-bold">{user.name}</h2>
                <p className="mt-2 text-sm text-slate-300">{roleSubtitle}</p>
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Contact</p>
                <div className="mt-4 space-y-3 text-slate-200">
                  <div className="flex items-center gap-3">
                    <FiMail className="text-slate-400" />
                    <span>{user.email}</span>
                  </div>
                  {user.location && (
                    <div className="flex items-center gap-3">
                      <FiMapPin className="text-slate-400" />
                      <span>{user.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <FiCalendar className="text-slate-400" />
                    <span>Joined: {joined || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-sky-600/10 to-slate-950/60 p-6 shadow-[0_20px_60px_rgba(14,165,233,0.12)]">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Strength</p>
                    <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-slate-200">{roleLabel}</span>
                  </div>
                  <p className="mt-4 text-lg font-semibold text-white">{roleSubtitle}</p>
                  <ul className="mt-4 space-y-2 text-sm text-slate-300">
                    <li>• Amplify trusted local voices</li>
                    <li>• Discover neighborhood opportunities</li>
                    <li>• Build stronger community connections</li>
                  </ul>
                </div>
                <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-emerald-500/10 to-slate-950/60 p-6 shadow-[0_20px_60px_rgba(16,185,129,0.12)]">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Focus</p>
                    <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-slate-200">Actions</span>
                  </div>
                  <p className="mt-4 text-lg font-semibold text-white">Drive local impact</p>
                  <ul className="mt-4 space-y-2 text-sm text-slate-300">
                    <li>• Add and improve places</li>
                    <li>• Share events and job leads</li>
                    <li>• Help neighbors find what matters</li>
                  </ul>
                </div>
              </div>
            </div>
          </aside>

          <main className="space-y-8">
            <div className="rounded-[2.5rem] border border-white/10 bg-white/10 p-8 shadow-[0_30px_80px_-30px_rgba(255,255,255,0.15)] backdrop-blur-xl">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Overview</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">Your community pulse</h3>
                </div>
                <div className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 ring-1 ring-white/10">
                  {greeting}
                </div>
              </div>
              <p className="mt-4 text-slate-300 leading-7">
                This dashboard keeps your latest notifications, applications, and role details front and center.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Notifications</p>
                  <p className="mt-4 text-3xl font-semibold text-white">{notifications.length}</p>
                  <p className="mt-2 text-sm text-slate-400">Updates waiting for review</p>
                </div>
                <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Applications</p>
                  <p className="mt-4 text-3xl font-semibold text-white">{applications.length}</p>
                  <p className="mt-2 text-sm text-slate-400">Active job requests</p>
                </div>
                <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Next step</p>
                  <p className="mt-4 text-3xl font-semibold text-white">{applications.length > 0 ? 'Review applicants' : 'Share more listings'}</p>
                  <p className="mt-2 text-sm text-slate-400">Focus your next update</p>
                </div>
              </div>
            </div>

            {['contributor', 'verified_contributor'].includes(user.role) && (
              <div className="rounded-[2.5rem] border border-white/10 bg-white/10 p-8 shadow-[0_30px_80px_-30px_rgba(255,255,255,0.15)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h4 className="text-xl font-semibold text-white">Application activity</h4>
                    <p className="mt-2 text-sm text-slate-400">Recent job notifications and applicant summaries.</p>
                  </div>
                  <div className="rounded-full bg-slate-900/70 px-4 py-2 text-sm font-semibold text-slate-200">
                    {notifications.length} updates
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {notifications.length === 0 ? (
                    <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 text-slate-300">
                      No recent notifications yet. Share more jobs or check back later for new applicants.
                    </div>
                  ) : (
                    notifications.map(notification => (
                      <div key={notification._id} className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 transition hover:border-sky-400/30 hover:bg-slate-950/85">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-semibold text-white">{notification.applicantId?.name || 'Unknown applicant'}</p>
                            <p className="text-sm text-slate-400">{notification.jobId?.title || 'Job applied'} • {notification.applicantId?.email || 'No email'}</p>
                            <p className="mt-2 text-sm text-sky-300">{notification.read ? 'Read' : 'New application'}</p>
                          </div>
                          <div className="text-right text-xs text-slate-500">
                            {new Date(notification.createdAt).toLocaleDateString()}<br />
                            {new Date(notification.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {['contributor', 'verified_contributor'].includes(user.role) && applications.length > 0 && (
              <div className="rounded-[2.5rem] border border-white/10 bg-white/10 p-8 shadow-[0_30px_80px_-30px_rgba(255,255,255,0.15)] backdrop-blur-xl">
                <h4 className="text-xl font-semibold text-white">Job applications</h4>
                <p className="mt-2 text-sm text-slate-400">Tap to view applicant details.</p>
                <div className="mt-6 space-y-4">
                  {applications.map(app => (
                    <button
                      key={app._id}
                      onClick={() => setSelectedApplication(app)}
                      className="w-full rounded-[2rem] border border-white/10 bg-slate-950/70 p-5 text-left transition hover:border-sky-400/30 hover:bg-slate-950/85"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-white">{app.name}</p>
                          <p className="text-sm text-slate-400">{app.jobId?.title || 'Job title'} • {app.email}</p>
                        </div>
                        {app.cv && <span className="rounded-full bg-slate-900/70 px-3 py-1 text-xs text-slate-200">CV attached</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950/95 p-8 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-white">{selectedApplication.name}</h2>
                <p className="mt-1 text-sm text-slate-400">Application details</p>
              </div>
              <button
                onClick={() => setSelectedApplication(null)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Email</p>
                <p className="mt-2 text-white">{selectedApplication.email}</p>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Phone</p>
                <p className="mt-2 text-white">{selectedApplication.phone || 'Not provided'}</p>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Address</p>
                <p className="mt-2 text-white">{selectedApplication.address || 'Not provided'}</p>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">DOB</p>
                <p className="mt-2 text-white">{selectedApplication.dateOfBirth ? new Date(selectedApplication.dateOfBirth).toLocaleDateString() : 'Not provided'}</p>
              </div>
            </div>

            <div className="mt-8 rounded-[2rem] border border-white/10 bg-slate-950/80 p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Cover letter</p>
              <p className="mt-3 whitespace-pre-wrap text-slate-200">{selectedApplication.coverLetter || 'No cover letter provided.'}</p>
            </div>

            {selectedApplication.cv && (
              <div className="mt-6 rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Resume</p>
                <a href={selectedApplication.cv} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900/95">
                  📄 View resume
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
