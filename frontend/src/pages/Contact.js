import { useState } from 'react';
import toast from 'react-hot-toast';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate sending feedback
    toast.success('Feedback sent!');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Contact Us</h1>
      <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded">
        <input type="text" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-2 mb-2 border" required />
        <textarea placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full p-2 mb-2 border" required />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2">Send Feedback</button>
      </form>
      <p className="mt-4">Email: info@bilaspurconnect.com | Phone: +91-1234567890</p>
    </div>
  );
};

export default Contact;