import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      toast.success('Logged in successfully');
      navigate('/');
    } catch {
      toast.error('Login failed');
    }
  };

  return (
    <div
      className="
        min-h-screen flex items-center justify-center px-4 relative overflow-hidden
        bg-gradient-to-br from-gray-100 via-slate-100 to-gray-200
        dark:from-[#020617] dark:via-[#020617] dark:to-[#020617]
      "
    >
      {/* subtle background glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-500/20 rounded-full blur-[120px]" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-pink-400/20 dark:bg-pink-500/20 rounded-full blur-[120px]" />

      {/* Glass Card */}
      <div
        className="
          relative z-10 w-full max-w-md rounded-2xl p-8
          backdrop-blur-xl
          bg-white/70 dark:bg-white/10
          border border-white/40 dark:border-white/20
          shadow-[0_20px_60px_rgba(0,0,0,0.25)]
          dark:shadow-[0_20px_60px_rgba(0,0,0,0.7)]
        "
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Welcome Back
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Login to your account
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="
                w-full pl-10 pr-4 py-3 rounded-lg
                bg-white/80 dark:bg-white/10
                text-gray-900 dark:text-white
                placeholder-gray-400 dark:placeholder-gray-500
                border border-gray-300/70 dark:border-white/20
                focus:outline-none focus:ring-2 focus:ring-indigo-500/40
              "
            />
          </div>

          {/* Password */}
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="
                w-full pl-10 pr-4 py-3 rounded-lg
                bg-white/80 dark:bg-white/10
                text-gray-900 dark:text-white
                placeholder-gray-400 dark:placeholder-gray-500
                border border-gray-300/70 dark:border-white/20
                focus:outline-none focus:ring-2 focus:ring-indigo-500/40
              "
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="
              w-full py-3 rounded-lg font-semibold text-white
              bg-gradient-to-r from-indigo-500 to-pink-500
              hover:from-indigo-600 hover:to-pink-600
              transition
              shadow-lg
            "
          >
            Login
          </button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Don’t have an account?{' '}
          <span
            onClick={() => navigate('/register')}
            className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
