import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiBriefcase } from 'react-icons/fi';

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'normal',
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', form);
      toast.success('Registered successfully!');
      navigate('/login');
    } catch {
      toast.error('Registration failed');
    }
  };

  return (
    <div
      className="
        min-h-screen flex items-center justify-center px-4
        bg-gradient-to-br from-slate-100 to-slate-200
        dark:from-[#020617] dark:to-[#020617]
      "
    >
      <div className="relative w-full max-w-md">

        {/* Soft glow */}
        <div
          className="
            absolute inset-0 -z-10 rounded-3xl
            bg-gradient-to-br from-indigo-400/20 to-pink-400/20
            dark:from-indigo-500/20 dark:to-pink-500/20
            blur-2xl
          "
        />

        {/* Glass Card */}
        <div
          className="
            rounded-3xl p-8
            backdrop-blur-xl
            bg-white/80 dark:bg-white/10
            border border-slate-200 dark:border-white/20
            shadow-xl
          "
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Create Account
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Start your journey with us
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="
                  w-full h-12 pl-10 pr-4 rounded-xl
                  bg-white dark:bg-white/10
                  text-slate-900 dark:text-white
                  placeholder-slate-400 dark:placeholder-slate-500
                  border border-slate-300 dark:border-white/20
                  focus:outline-none focus:ring-2 focus:ring-indigo-500/40
                "
              />
            </div>

            {/* Email */}
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="
                  w-full h-12 pl-10 pr-4 rounded-xl
                  bg-white dark:bg-white/10
                  text-slate-900 dark:text-white
                  placeholder-slate-400 dark:placeholder-slate-500
                  border border-slate-300 dark:border-white/20
                  focus:outline-none focus:ring-2 focus:ring-indigo-500/40
                "
              />
            </div>

            {/* Password */}
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                className="
                  w-full h-12 pl-10 pr-4 rounded-xl
                  bg-white dark:bg-white/10
                  text-slate-900 dark:text-white
                  placeholder-slate-400 dark:placeholder-slate-500
                  border border-slate-300 dark:border-white/20
                  focus:outline-none focus:ring-2 focus:ring-indigo-500/40
                "
              />
            </div>

            {/* Role (DARK MODE FIXED) */}
            <div className="relative">
              <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none" />

              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="
                  w-full h-12 appearance-none
                  pl-10 pr-10 rounded-xl
                  bg-white dark:bg-white/10
                  text-slate-900 dark:text-white
                  border border-slate-300 dark:border-white/20
                  focus:outline-none focus:ring-2 focus:ring-indigo-500/40
                "
              >
                <option
                  value="normal"
                  className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                >
                  Normal User
                </option>
                <option
                  value="employer"
                  className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                >
                  Verified Contributor
                </option>
              </select>

              <svg
                className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="
                w-full py-3 rounded-xl font-semibold text-white
                bg-gradient-to-r from-indigo-500 to-pink-500
                hover:from-indigo-600 hover:to-pink-600
                transition
              "
            >
              Register
            </button>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <span
              onClick={() => navigate('/login')}
              className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
