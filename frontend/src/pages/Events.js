import { useEffect, useState } from 'react';
import api from '../services/api';
import EventCard from '../components/EventCard';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiSearch } from 'react-icons/fi';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    location: '',
    category: '',
    date: ''
  });

  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    organizer: '',
    category: '',
    registrationLink: ''
  });

  const [image, setImage] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchEvents = async () => {
    const res = await api.get('/events', { params: filters });
    setEvents(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('Form data:', form);
    
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) { // Only append non-empty values
        fd.append(key, value);
      }
    });
    if (image) fd.append('photo', image);
    
    // Log FormData contents
    console.log('FormData contents:');
    for (let pair of fd.entries()) {
      console.log(pair[0] + ': ' + pair[1]);
    }
    
    try {
      await api.post('/events/add', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Event submitted for approval');
      setShowPopup(false);
      setForm({
        title: '',
        description: '',
        date: '',
        location: '',
        organizer: '',
        category: '',
        registrationLink: ''
      });
      setImage(null);
      fetchEvents();
    } catch (error) {
      console.error('Error submitting event:', error);
      toast.error(error.response?.data?.error || 'Error submitting event');
    }
  };

  return (
    <div className="
      min-h-screen px-6 pb-10 pt-24
      bg-gradient-to-br from-indigo-50 via-cyan-50 to-emerald-50
      dark:from-gray-900 dark:via-gray-950 dark:to-black
    ">

      {/* ---------- Heading ---------- */}
      <h1 className="text-4xl font-extrabold mb-6 text-gray-800 dark:text-gray-100">
        🎉 Events
      </h1>

      {/* ---------- Add Event Button ---------- */}
      <div className="flex justify-end mb-8">
        <button
          onClick={() => setShowPopup(true)}
          className="
            flex items-center gap-2 px-6 py-2 rounded-full
            bg-gradient-to-r from-indigo-600 to-cyan-600
            text-white shadow-lg hover:scale-105 transition
          "
        >
          <FiPlus /> Add Event
        </button>
      </div>

      {/* ---------- Filters ---------- */}
      <div className="
        mb-8 p-4 rounded-2xl backdrop-blur-lg
        bg-white/70 dark:bg-gray-900/70
        border border-gray-200 dark:border-gray-700
        shadow-sm
      ">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search events"
              className="
                pl-10 w-full p-2 rounded-xl border
                bg-white dark:bg-gray-800
                text-gray-800 dark:text-gray-100
                border-gray-300 dark:border-gray-700
              "
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          <input
            type="text"
            placeholder="Location"
            className="
              p-2 rounded-xl border
              bg-white dark:bg-gray-800
              text-gray-800 dark:text-gray-100
              border-gray-300 dark:border-gray-700
            "
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          />

          <select
            className="
              p-2 rounded-xl border
              bg-white dark:bg-gray-800
              text-gray-800 dark:text-gray-100
              border-gray-300 dark:border-gray-700
            "
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            <option value="Tech">Tech</option>
            <option value="Cultural">Cultural</option>
            <option value="Sports">Sports</option>
            <option value="Workshop">Workshop</option>
          </select>

          <input
            type="date"
            className="
              p-2 rounded-xl border
              bg-white dark:bg-gray-800
              text-gray-800 dark:text-gray-100
              border-gray-300 dark:border-gray-700
            "
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          />
        </div>
      </div>

      {/* ---------- Events Grid ---------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map(e => (
          <EventCard key={e._id} event={e} />
        ))}
      </div>

      {/* ---------- Popup ---------- */}
      {showPopup && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="
            bg-white dark:bg-gray-900
            rounded-3xl w-full max-w-lg p-6 relative
            border border-gray-200 dark:border-gray-700
            shadow-2xl
          ">

            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500"
            >
              <FiX size={22} />
            </button>

            <h2 className="text-2xl font-bold mb-4 text-indigo-600 dark:text-cyan-400">
              Create New Event
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              {['title', 'description', 'location', 'organizer'].map((field) => (
                <input
                  key={field}
                  required
                  className="
                    w-full p-2 rounded-xl border
                    bg-white dark:bg-gray-800
                    text-gray-800 dark:text-gray-100
                    border-gray-300 dark:border-gray-700
                  "
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                />
              ))}

              <input
                type="text"
                placeholder="Registration Link (Optional)"
                className="
                  w-full p-2 rounded-xl border
                  bg-white dark:bg-gray-800
                  text-gray-800 dark:text-gray-100
                  border-gray-300 dark:border-gray-700
                "
                value={form.registrationLink}
                onChange={(e) => setForm({ ...form, registrationLink: e.target.value })}
              />

              <input
                type="date"
                required
                value={form.date}
                className="w-full p-2 rounded-xl border bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border-gray-300 dark:border-gray-700"
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />

              <select
                className="w-full p-2 rounded-xl border bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border-gray-300 dark:border-gray-700"
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="">Select Category</option>
                <option value="Tech">Tech</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Workshop">Workshop</option>
              </select>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload Event Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-500 dark:text-gray-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-indigo-50 file:text-indigo-700
                    hover:file:bg-indigo-100
                    dark:file:bg-gray-800 dark:file:text-cyan-400
                  "
                />
                {image && (
                  <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Selected: {image.name}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="
                  w-full py-2 rounded-xl font-semibold
                  bg-gradient-to-r from-indigo-600 to-cyan-600
                  text-white hover:scale-[1.02] transition
                "
              >
                Submit Event
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
