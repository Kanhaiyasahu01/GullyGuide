import { useEffect, useState } from 'react';
import api from '../services/api';
import EventCard from '../components/EventCard';
import CalendarView from '../components/CalendarView';
import toast from 'react-hot-toast';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', date: '', location: '', organizer: '', registrationLink: '' });

  useEffect(() => {
    api.get('/events').then(res => setEvents(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events/add', form);
      toast.success('Event submitted for approval');
      setForm({ title: '', description: '', date: '', location: '', organizer: '', registrationLink: '' });
    } catch (err) {
      toast.error('Error submitting event');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Events</h1>
      <CalendarView events={events} />
      <form onSubmit={handleSubmit} className="mb-8 bg-gray-100 p-4 rounded">
        <input type="text" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full p-2 mb-2 border" required />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="text" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="text" placeholder="Organizer" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="url" placeholder="Registration Link" value={form.registrationLink} onChange={(e) => setForm({ ...form, registrationLink: e.target.value })} className="w-full p-2 mb-2 border" />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2">Submit Event</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map(e => <EventCard key={e._id} event={e} />)}
      </div>
    </div>
  );
};

export default Events;