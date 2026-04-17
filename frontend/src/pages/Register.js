import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', form);
      toast.success('Registered! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error('Registration failed');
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
        <h1 className="text-3xl font-bold mb-4 text-center text-white drop-shadow-md">Register</h1>
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl shadow-2xl border border-white/30 bg-white/20 backdrop-blur-xl p-8 flex flex-col items-center"
        >
          <input type="text" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-80 p-3 rounded-xl mb-3 transition-all duration-200 placeholder:text-gray-700" style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(148,163,184,0.6)', color: '#1f2937' }} required />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-80 p-3 rounded-xl mb-3 transition-all duration-200 placeholder:text-gray-700" style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(148,163,184,0.6)', color: '#1f2937' }} required />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-80 p-3 rounded-xl mb-3 transition-all duration-200 placeholder:text-gray-700" style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(148,163,184,0.6)', color: '#1f2937' }} required />
          <button type="submit" className="px-6 py-2 rounded-lg mt-2 font-bold tracking-wide shadow-lg transition hover:opacity-90" style={{ background: '#f97316', color: '#fff' }}>REGISTER</button>
        </form>
      </div>
    </div>
  );
};

export default Register;