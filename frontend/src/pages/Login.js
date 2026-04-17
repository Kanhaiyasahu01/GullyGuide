import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

import toast from 'react-hot-toast';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      toast.success('Logged in!');
      navigate('/');
    } catch (err) {
      toast.error('Login failed');
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative"
      style={{
        backgroundImage: "url('/assets/heritage.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] z-0" />
      <div className="w-full max-w-md mx-auto z-10 px-4">
        <h1 className="text-3xl font-bold mb-4 text-center text-white drop-shadow-md">Login</h1>
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl shadow-2xl border border-white/30 bg-white/20 backdrop-blur-xl p-8 flex flex-col items-center"
        >
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-80 p-3 rounded-xl mb-4 transition-all duration-200"
            style={{ background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.5)', color: '#1f2937' }}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-80 p-3 rounded-xl mb-4 transition-all duration-200"
            style={{ background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.5)', color: '#1f2937' }}
            required
          />
          <button
            type="submit"
            className="px-6 py-2 rounded-lg mt-2 font-bold tracking-wide shadow-lg transition hover:opacity-90"
            style={{ background: '#f97316', color: '#fff' }}
          >
            LOGIN
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
