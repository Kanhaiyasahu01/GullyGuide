import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FiBarChart2,
  FiUsers,
  FiAlertTriangle,
  FiActivity,
  FiShield,
  FiSettings,
  FiCpu,
  FiDatabase,
  FiTool,
  FiBell,
  FiLock,
  FiTrendingUp,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiDownload,
  FiEye,
  FiZap,
} from 'react-icons/fi';

/* ---------------- Glass Card ---------------- */
const GlassCard = ({ children, className = '' }) => (
  <div
    className={`
      backdrop-blur-2xl bg-white/50 dark:bg-slate-900/70
      border border-white/20 dark:border-slate-700
      rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.4)]
      p-5 transition-all
      ${className}
    `}
  >
    {children}
  </div>
);

/* ---------------- Button ---------------- */
const ActionButton = ({ icon: Icon, label, onClick, danger }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
      ${
        danger
          ? 'bg-red-500/90 hover:bg-red-600 text-white'
          : 'bg-indigo-500 hover:bg-indigo-600 text-white'
      }
    `}
  >
    <Icon size={16} />
    {label}
  </button>
);

/* ---------------- Badge ---------------- */
const Badge = ({ text, type = 'info' }) => {
  const colors = {
    info: 'bg-blue-500/20 text-blue-400',
    success: 'bg-emerald-500/20 text-emerald-400',
    warning: 'bg-amber-500/20 text-amber-400',
    danger: 'bg-red-500/20 text-red-400',
  };
  return (
    <span className={`px-2 py-1 text-xs rounded-lg ${colors[type]}`}>
      {text}
    </span>
  );
};

const AdminPanel = () => {
  const [tab, setTab] = useState('dashboard');

  useEffect(() => {
    toast.success('Admin panel loaded');
  }, []);

  return (
    <div
      className="
        min-h-screen px-6 pt-20 pb-10
        bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100
        dark:from-[#020617] dark:via-[#020617] dark:to-[#020617]
      "
    >
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-slate-800 dark:text-white">
          Admin Control Center
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Full platform administration & monitoring
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3 mb-10">
        {[
          ['dashboard', FiTrendingUp],
          ['users', FiUsers],
          ['analytics', FiBarChart2],
          ['reports', FiAlertTriangle],
          ['security', FiShield],
          ['system', FiCpu],
          ['tools', FiTool],
          ['settings', FiSettings],
        ].map(([t, Icon]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`
              flex items-center gap-2 px-5 py-2 rounded-xl font-medium capitalize
              ${
                tab === t
                  ? 'bg-indigo-500 text-white shadow-lg'
                  : 'bg-white/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }
            `}
          >
            <Icon /> {t}
          </button>
        ))}
      </div>

      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Platform Metrics
            </h3>
            <ul className="space-y-2 text-slate-500 dark:text-slate-400">
              <li>Active Users: 12,438</li>
              <li>Concurrent Sessions: 1,204</li>
              <li>API Requests / min: 9,832</li>
              <li>Error Rate: 0.12%</li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Quick Actions
            </h3>
            <div className="flex flex-wrap gap-3">
              <ActionButton icon={FiRefreshCw} label="Refresh Stats" />
              <ActionButton icon={FiDownload} label="Export Snapshot" />
              <ActionButton icon={FiEye} label="View Logs" />
            </div>
          </GlassCard>

          <GlassCard className="md:col-span-2">
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Recent Activity
            </h3>
            <ul className="space-y-2 text-slate-500 dark:text-slate-400">
              <li>Admin logged in • 2 mins ago</li>
              <li>User #1823 verified</li>
              <li>Report #556 resolved</li>
              <li>Backup completed successfully</li>
            </ul>
          </GlassCard>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              User Breakdown
            </h3>
            <ul className="space-y-2 text-slate-500 dark:text-slate-400">
              <li>Normal Users: 10,234</li>
              <li>Verified Users: 1,980</li>
              <li>Banned Users: 47</li>
              <li>Admins: 12</li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              User Actions
            </h3>
            <div className="flex flex-wrap gap-3">
              <ActionButton icon={FiCheckCircle} label="Verify User" />
              <ActionButton icon={FiXCircle} label="Suspend User" danger />
              <ActionButton icon={FiTrash2} label="Delete User" danger />
              <ActionButton icon={FiEye} label="View Profiles" />
            </div>
          </GlassCard>

          <GlassCard className="md:col-span-2">
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Recent Registrations
            </h3>
            <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
              <span>User #9032</span>
              <Badge text="Pending" type="warning" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Engagement Metrics
            </h3>
            <ul className="text-slate-500 dark:text-slate-400 space-y-2">
              <li>Daily Active Users: 6,201</li>
              <li>Avg Session Time: 7m 34s</li>
              <li>Bounce Rate: 22%</li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Analytics Actions
            </h3>
            <div className="flex flex-wrap gap-3">
              <ActionButton icon={FiBarChart2} label="View Charts" />
              <ActionButton icon={FiZap} label="Real-time Data" />
              <ActionButton icon={FiDownload} label="Export Analytics" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Reports Queue
            </h3>
            <ul className="space-y-2 text-slate-500 dark:text-slate-400">
              <li>Spam Content <Badge text="High" type="danger" /></li>
              <li>Abusive Language <Badge text="Medium" type="warning" /></li>
              <li>Fake Profile <Badge text="Low" type="info" /></li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Moderation Actions
            </h3>
            <div className="flex flex-wrap gap-3">
              <ActionButton icon={FiCheckCircle} label="Resolve" />
              <ActionButton icon={FiTrash2} label="Delete Content" danger />
              <ActionButton icon={FiEye} label="Inspect Report" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* SECURITY */}
      {tab === 'security' && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Security Status
            </h3>
            <ul className="text-slate-500 dark:text-slate-400 space-y-2">
              <li>2FA: Enabled</li>
              <li>Firewall: Active</li>
              <li>Blocked Attempts Today: 5</li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              Security Actions
            </h3>
            <div className="flex flex-wrap gap-3">
              <ActionButton icon={FiLock} label="Force 2FA" />
              <ActionButton icon={FiShield} label="Scan Threats" />
              <ActionButton icon={FiRefreshCw} label="Revoke Sessions" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* SYSTEM */}
      {tab === 'system' && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              System Resources
            </h3>
            <ul className="text-slate-500 dark:text-slate-400 space-y-2">
              <li>CPU Usage: 28%</li>
              <li>Memory Usage: 61%</li>
              <li>Disk Health: Optimal</li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
              System Controls
            </h3>
            <div className="flex flex-wrap gap-3">
              <ActionButton icon={FiCpu} label="Restart Services" />
              <ActionButton icon={FiDatabase} label="Check DB" />
              <ActionButton icon={FiTool} label="Maintenance Mode" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* TOOLS */}
      {tab === 'tools' && (
        <GlassCard>
          <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
            Admin Utilities
          </h3>
          <div className="flex flex-wrap gap-3">
            <ActionButton icon={FiDownload} label="Backup Now" />
            <ActionButton icon={FiRefreshCw} label="Clear Cache" />
            <ActionButton icon={FiEye} label="View Logs" />
          </div>
        </GlassCard>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <GlassCard>
          <h3 className="font-semibold mb-3 text-slate-800 dark:text-white">
            Platform Configuration
          </h3>
          <ul className="text-slate-500 dark:text-slate-400 space-y-2">
            <li>Feature Flags: Enabled</li>
            <li>Email Notifications: Active</li>
            <li>Privacy Mode: Standard</li>
          </ul>
        </GlassCard>
      )}
    </div>
  );
};

export default AdminPanel;
