import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';

const RegisterShop = () => {
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    phone: '',
    address: '',
    timing: '',
    images: [],
    lng: '',
    lat: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setForm({ ...form, images: Array.from(e.target.files) });
  };

  // Auto-fill coordinates using browser geolocation
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(prev => ({
          ...prev,
          lat: pos.coords.latitude.toString(),
          lng: pos.coords.longitude.toString()
        }));
        toast.success('Location detected!');
        setLocating(false);
      },
      () => {
        toast.error('Unable to detect location');
        setLocating(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate coordinates
    if (!form.lat || !form.lng) {
      toast.error('Please provide shop coordinates');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();

      // Append all text fields
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('phone', form.phone);
      fd.append('address', form.address);
      fd.append('timing', form.timing);

      // ✅ Backend expects coordinates as [lng, lat] array
      fd.append('coordinates', JSON.stringify([parseFloat(form.lng), parseFloat(form.lat)]));

      // Append images
      form.images.forEach((file) => fd.append('images', file));

      const token = localStorage.getItem('token');
      await api.post('/shops/add', fd, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Shop registered successfully!');
      navigate('/shops');
   } catch (err) {
  console.error('Full error:', err);
  console.error('Response data:', err?.response?.data);
  console.error('Response status:', err?.response?.status);
  toast.error(err?.response?.data?.error || err?.response?.data?.details || 'Failed to register shop');
} finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative" style={{ backgroundImage: "url('/assets/gradient.jpg')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
      <div className="max-w-md w-full space-y-8 bg-white/12 border border-white/25 p-8 rounded-xl shadow-lg backdrop-blur-xl relative">
        <button
          type="button"
          onClick={() => navigate('/shops')}
          className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center transition"
          aria-label="Close registration form"
        >
          ✕
        </button>
        <h2 className="text-2xl font-bold text-center text-white">Register New Shop</h2>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <input name="name" type="text" required placeholder="Shop Name" value={form.name} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60" />
            <textarea name="description" required placeholder="Description" value={form.description} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60" />
            <input name="category" type="text" required placeholder="Category" value={form.category} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60" />
            <input name="phone" type="text" required placeholder="Phone" value={form.phone} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60" />
            <input name="address" type="text" required placeholder="Address" value={form.address} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60" />
            <input name="timing" type="text" required placeholder="Timing (e.g. 9AM - 9PM)" value={form.timing} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60" />

            {/* ✅ Coordinates Section */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-transform"
              >
                <FiMapPin />
                {locating ? 'Detecting...' : 'Use My Current Location'}
              </button>
              <div className="flex gap-2">
                <input
                  name="lat"
                  type="number"
                  step="any"
                  required
                  placeholder="Latitude"
                  value={form.lat}
                  onChange={handleChange}
                  className="w-1/2 px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
                <input
                  name="lng"
                  type="number"
                  step="any"
                  required
                  placeholder="Longitude"
                  value={form.lng}
                  onChange={handleChange}
                  className="w-1/2 px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
              </div>
            </div>

            <input name="images" type="file" accept="image/*" multiple onChange={handleFileChange} className="w-full text-white" />
          </div>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/shops')}
              className="flex-1 py-2 px-4 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="flex-1 py-2 px-4 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50">
              {submitting ? 'Registering...' : 'Register Shop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterShop;
