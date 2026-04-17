import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const glassButtonClass = 'transition rounded-3xl border border-white/15 bg-white/10 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.18)] text-white hover:bg-white/15';

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(59,130,246,0.2), rgba(7,10,21,0.98) 36%)`,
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

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message sent successfully!');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen px-4 py-24 relative overflow-hidden" style={backgroundStyle}>
      <div className="absolute left-0 top-24 w-72 h-72 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
      <div className="absolute right-0 bottom-10 w-80 h-80 rounded-full bg-orange-500/15 blur-3xl pointer-events-none" />

      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-8">
          <div className="rounded-[2rem] border border-white/15 bg-white/10 p-10 shadow-[0_30px_90px_rgba(15,23,42,0.25)] backdrop-blur-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20">
              Contact & Support
            </span>
            <h1 className="mt-6 text-5xl font-extrabold text-white leading-tight">
              Let’s build the best local guide together.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-white/70 leading-8">
              Have a question, feedback, or partnership idea? Send us a message and our team will respond within 24 hours.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-white/50">Email</p>
                <p className="mt-3 text-lg font-semibold text-white">info@gullyguide.com</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-white/50">Phone</p>
                <p className="mt-3 text-lg font-semibold text-white">+91 12345 67890</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-white/50">Support Hours</p>
                <p className="mt-3 text-lg font-semibold text-white">Mon – Fri, 9am – 7pm</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-white/50">Location</p>
                <p className="mt-3 text-lg font-semibold text-white">Mumbai, India</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-[2rem] border border-white/15 bg-white/10 p-8 shadow-[0_30px_90px_rgba(15,23,42,0.22)] backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/80">Send a message</p>
          <h2 className="mt-4 text-4xl font-bold text-white">We’d love to hear from you.</h2>
          <p className="mt-3 text-white/70">Share your feedback, suggest a new feature, or ask about collaboration opportunities.</p>

          <div className="mt-8 space-y-5">
            <label className="block">
              <span className="text-sm text-white/70">Full Name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your name"
                required
                className="mt-2 w-full rounded-3xl border border-white/15 bg-white/10 px-5 py-4 text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
              />
            </label>

            <label className="block">
              <span className="text-sm text-white/70">Email Address</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email"
                required
                className="mt-2 w-full rounded-3xl border border-white/15 bg-white/10 px-5 py-4 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </label>

            <label className="block">
              <span className="text-sm text-white/70">Message</span>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your message here..."
                rows={6}
                required
                className="mt-2 w-full rounded-3xl border border-white/15 bg-white/10 px-5 py-4 text-white outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-400/20"
              />
            </label>
          </div>

          <button
            type="submit"
            className={`${glassButtonClass} mt-8 w-full py-4 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 font-semibold text-white shadow-lg shadow-orange-500/20`}
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
