import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiMessageSquare, FiPhone } from 'react-icons/fi';

/* -------- Glass Card -------- */
const GlassCard = ({ children, className = '' }) => (
  <div
    className={`
      backdrop-blur-xl bg-white/70 dark:bg-slate-900/80
      border border-white/20 dark:border-slate-700
      rounded-2xl shadow-lg dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
      ${className}
    `}
  >
    {children}
  </div>
);

const Contact = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Feedback sent successfully!');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    /* 🔥 pt-24 fixes navbar overlap */
    <div className="min-h-screen pt-24 px-4 pb-10 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#020617] dark:to-[#020617]">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
            Contact Us
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Have questions or feedback? We’d love to hear from you.
          </p>
        </div>

        {/* Form Card */}
        <GlassCard className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg
                    bg-white/60 dark:bg-slate-800
                    border border-slate-300 dark:border-slate-700
                    text-slate-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-3.5 text-slate-400" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  required
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg
                    bg-white/60 dark:bg-slate-800
                    border border-slate-300 dark:border-slate-700
                    text-slate-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Message
              </label>
              <div className="relative">
                <FiMessageSquare className="absolute left-3 top-3.5 text-slate-400" />
                <textarea
                  rows="5"
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  required
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg
                    bg-white/60 dark:bg-slate-800
                    border border-slate-300 dark:border-slate-700
                    text-slate-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3 rounded-xl font-semibold text-white
                bg-blue-600 hover:bg-blue-700
                shadow-lg shadow-blue-500/30
                transition-all"
            >
              Send Feedback
            </button>
          </form>
        </GlassCard>

        {/* Contact Info */}
        <div className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
          <p className="flex items-center justify-center gap-2 mb-1">
            <FiMail /> info@bilaspurconnect.com
          </p>
          <p className="flex items-center justify-center gap-2">
            <FiPhone /> +91-1234567890
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
