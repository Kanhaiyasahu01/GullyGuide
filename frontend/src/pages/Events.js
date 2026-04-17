import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import EventCard from '../components/EventCard';
import toast from 'react-hot-toast';
import { FiMapPin } from 'react-icons/fi';
import MapComponent from '../components/MapComponent';
import { sortPostsByContributorVotes, fetchContributorVotes } from '../utils/sortPostsByContributorVotes';

const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', date: '', location: '', latitude: null, longitude: null, organizer: '', registrationLink: '', photo: null });
  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventMap, setShowEventMap] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [calMonth, setCalMonth] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyEvents, setNearbyEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [registrationForm, setRegistrationForm] = useState({
    name: '',
    dateOfBirth: '',
    address: '',
    email: '',
    phone: '',
    message: ''
  });

  const glassButtonClass = 'transition rounded-lg border border-white/20 bg-white/10 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] text-white hover:bg-white/15';
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(59,130,246,0.22), rgba(7,10,21,0.98) 35%)`,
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

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const [eventsRes, votesMap] = await Promise.all([
        api.get('/events'),
        fetchContributorVotes(api)
      ]);
      
      // Sort by contributor votes (descending) and then by creation date (most recent first)
      const sortedEvents = sortPostsByContributorVotes(
        eventsRes.data || [],
        votesMap,
        'postedBy',
        'createdAt'
      );
      
      setEvents(sortedEvents);
      if (nearbyOnly && userLocation) {
        setNearbyEvents(filterEventsNearMe(sortedEvents, userLocation.lat, userLocation.lng));
      }
      
      // Find which events the current user has already registered for
      if (user?._id && sortedEvents) {
        const registered = new Set();
        sortedEvents.forEach(event => {
          if (event.registrants && Array.isArray(event.registrants)) {
            const isRegistered = event.registrants.some(reg => {
              const regId = reg && reg._id ? String(reg._id) : String(reg);
              return regId === String(user._id);
            });
            if (isRegistered) {
              registered.add(String(event._id));
            }
          }
        });
        setRegisteredEvents(registered);
      } else {
        setRegisteredEvents(new Set());
      }
    } catch (err) {
      console.error('Error fetching events:', err);
    }
  };

  const getExactLocation = () => {
    setGettingLocation(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setForm({ ...form, latitude, longitude });
          toast.success(`Location captured: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          setGettingLocation(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Could not get your location. Please enable location access.');
          setGettingLocation(false);
        }
      );
    } else {
      toast.error('Geolocation not supported by your browser');
      setGettingLocation(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('date', form.date);
      fd.append('location', form.location);
      fd.append('organizer', form.organizer);
      fd.append('registrationLink', form.registrationLink);
      if (form.latitude !== null) fd.append('latitude', form.latitude);
      if (form.longitude !== null) fd.append('longitude', form.longitude);
      if (form.photo) fd.append('photo', form.photo);

      await api.post('/events/add', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Event submitted for approval');
      setForm({ title: '', description: '', date: '', location: '', latitude: null, longitude: null, organizer: '', registrationLink: '', photo: null });
      setShowEventForm(false);
      setShowEventMap(false);
    } catch (err) {
      console.error('Submit event error:', err);
      toast.error('Error submitting event');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterEvent = async (eventId) => {
    if (!user?._id) {
      toast.error('Please login to register for this event');
      navigate('/login');
      return;
    }

    if (registeredEvents.has(String(eventId))) {
      toast('You are already registered for this event');
      return;
    }

    setRegistrationForm({
      name: user?.name || '',
      dateOfBirth: '',
      address: '',
      email: user?.email || '',
      phone: '',
      message: ''
    });
    setShowRegistrationForm(eventId);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('submit') === '1') {
      setShowEventForm(true);
    }
  }, [location.search]);

  const calculateDistanceInKm = (lat1, lon1, lat2, lon2) => {
    const toRad = (value) => value * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return 6371 * c;
  };

  const filterEventsNearMe = (eventsArray, lat, lng, maxDistance = 5) => {
    if (!eventsArray || eventsArray.length === 0) return [];
    return eventsArray.filter(event => {
      if (!event.latitude || !event.longitude) return false;
      const distance = calculateDistanceInKm(lat, lng, Number(event.latitude), Number(event.longitude));
      return distance <= maxDistance;
    });
  };

  const requestNearbyEvents = () => {
    if (!('geolocation' in navigator)) {
      toast.error('Geolocation not supported by your browser');
      setNearbyOnly(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearby = filterEventsNearMe(events, latitude, longitude);
        setUserLocation({ lat: latitude, lng: longitude });
        setNearbyEvents(nearby);
        setNearbyOnly(true);
        if (nearby.length === 0) {
          toast('No nearby events found within 5 km');
        }
      },
      (error) => {
        console.error('Unable to get location for nearby events:', error);
        toast.error('Unable to get your location');
        setNearbyOnly(false);
      }
    );
  };

  const toggleNearbyEvents = () => {
    if (nearbyOnly) {
      setNearbyOnly(false);
      setNearbyEvents([]);
      return;
    }
    requestNearbyEvents();
  };

  const handleSubmitRegistration = async (e) => {
    e.preventDefault();
    
    // Validate all required fields
    if (!showRegistrationForm) {
      toast.error('Event ID is missing');
      return;
    }
    if (!registrationForm.name.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!registrationForm.dateOfBirth) {
      toast.error('Please select your date of birth');
      return;
    }
    if (!registrationForm.address.trim()) {
      toast.error('Please enter your address');
      return;
    }
    if (!registrationForm.email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    try {
      const payload = {
        eventId: showRegistrationForm,
        name: registrationForm.name,
        dateOfBirth: registrationForm.dateOfBirth,
        address: registrationForm.address,
        email: registrationForm.email,
        phone: registrationForm.phone,
        message: registrationForm.message
      };

      await api.post('/events/register', payload);
      toast.success('Registration submitted successfully!');
      setRegisteredEvents(prev => new Set([...prev, String(showRegistrationForm)]));
      setShowRegistrationForm(false);
      setSelectedEvent(null);
      setRegistrationForm({
        name: '',
        dateOfBirth: '',
        address: '',
        email: '',
        phone: '',
        message: ''
      });
      // Refresh events to see updated registrant count
      fetchEvents();
    } catch (err) {
      console.error('Registration error:', err);
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.details || err.message || 'Failed to submit registration';
      toast.error(errorMsg);
    }
  };

  // ── Custom Calendar Logic ──
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDay = (year, month) => new Date(year, month, 1).getDay();

  const year = calMonth.getFullYear();
  const month = calMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDay(year, month);
  const monthName = calMonth.toLocaleString('en', { month: 'long', year: 'numeric' });
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const eventDates = events
    .filter(e => e.date)
    .map(e => {
      const d = new Date(e.date);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    });

  const hasEvent = (day) => eventDates.includes(`${year}-${month}-${day}`);

  const prevMonth = () => setCalMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCalMonth(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const today = new Date();
  const isToday = (day) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen pt-24 pb-8 px-4 sm:px-6 lg:px-8 relative" style={backgroundStyle}>
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-white">Events</h1>
            <p className="text-white/80 max-w-2xl">Discover upcoming local events and stay connected to the community.</p>
          </div>
          <button
            onClick={toggleNearbyEvents}
            className={`${glassButtonClass} flex items-center gap-2 px-5 py-2 ${nearbyOnly ? 'bg-green-600' : 'bg-green-500 hover:bg-green-600'}`}
          >
            {nearbyOnly ? 'Showing Nearby' : 'Show Nearby'}
          </button>
        </div>
      </div>
      
      <div className="max-w-6xl mx-auto">

        {/* Events List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {(nearbyOnly ? nearbyEvents : events).length === 0 ? (
            <div className="col-span-full text-center py-12 text-white">
              <p className="text-xl font-semibold">No events yet</p>
            </div>
          ) : (
            (nearbyOnly ? nearbyEvents : events).map(event => <EventCard key={event._id} event={event} onViewMore={() => {
              setSelectedEvent(event);
              setShowRegistrationForm(false);
            }} />)
          )}
        </div>

        {/* Add Event Form Modal */}
        {showEventForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
            <div className="relative w-full max-w-3xl bg-white/12 border border-white/25 backdrop-blur-xl rounded-3xl p-8">
              <button
                type="button"
                onClick={() => setShowEventForm(false)}
                className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center transition"
                aria-label="Close event registration"
              >
                ✕
              </button>
              <h2 className="text-2xl font-bold mb-6 text-white">Submit an Event</h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Event Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                required
              />
              <input
                type="text"
                placeholder="Organizer"
                value={form.organizer}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                required
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white"
                required
              />
              <input
                type="text"
                placeholder="Location Name"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                required
              />

              <button
                type="button"
                onClick={getExactLocation}
                className={`${glassButtonClass} p-3 bg-green-500 text-white hover:bg-green-600 flex items-center justify-center gap-2 disabled:opacity-50`}
                disabled={gettingLocation}
              >
                <FiMapPin size={18} />
                {gettingLocation ? 'Getting...' : 'Get Exact Location'}
              </button>

              {form.latitude && form.longitude && (
                <div className="md:col-span-2 p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-sm">
                  📍 Lat: {form.latitude.toFixed(4)}, Lng: {form.longitude.toFixed(4)}
                </div>
              )}
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60 md:col-span-2"
                rows="4"
                required
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, photo: e.target.files[0] })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60 md:col-span-2"
              />
              <input
                type="text"
                placeholder="Registration Link (optional)"
                value={form.registrationLink}
                onChange={(e) => setForm({ ...form, registrationLink: e.target.value })}
                className="p-3 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60 md:col-span-2"
              />
              <div className="md:col-span-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowEventForm(false)}
                  className={`${glassButtonClass} flex-1 py-3 hover:bg-white/20 transition disabled:opacity-50`}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`${glassButtonClass} flex-1 py-3 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 transition disabled:opacity-50`}
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
        )}

        {/* Registration Form Modal */}
        {showRegistrationForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
            <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-8 max-w-2xl w-full my-8">
              <h2 className="text-2xl font-bold text-white mb-6">Register for Event</h2>
              <form onSubmit={handleSubmitRegistration} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={registrationForm.name}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/50"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={registrationForm.dateOfBirth}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, dateOfBirth: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white outline-none focus:ring-2 focus:ring-white/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Address *</label>
                  <textarea
                    required
                    value={registrationForm.address}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, address: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none resize-none focus:ring-2 focus:ring-white/50"
                    placeholder="Enter your full address"
                    rows="2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Email *</label>
                  <input
                    type="email"
                    required
                    value={registrationForm.email}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, email: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/50"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={registrationForm.phone}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, phone: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/50"
                    placeholder="Enter your phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-2">Message</label>
                  <textarea
                    value={registrationForm.message}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, message: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none resize-none focus:ring-2 focus:ring-white/50"
                    placeholder="Tell us anything about your event participation (optional)"
                    rows="3"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowRegistrationForm(false)}
                    className="flex-1 bg-white/20 border border-white/30 text-white py-2 rounded-lg hover:bg-white/30 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`${glassButtonClass} flex-1 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 transition font-semibold`}
                  >
                    Submit Registration
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Event Detail Modal */}
        {selectedEvent && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
            <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-8 max-w-2xl w-full my-8">
              {selectedEvent.image && (
                <img src={selectedEvent.image} alt={selectedEvent.title} className="w-full h-48 object-cover rounded-lg mb-4" />
              )}
              <h2 className="text-2xl font-bold text-white mb-4">{selectedEvent.title}</h2>
              <div className="space-y-3 text-white/90 mb-6">
                <p><span className="font-semibold text-white">Organizer:</span> {selectedEvent.organizer}</p>
                <p><span className="font-semibold text-white">Date:</span> {selectedEvent.date ? new Date(selectedEvent.date).toLocaleDateString() : 'N/A'}</p>
                <p><span className="font-semibold text-white">Location:</span> {selectedEvent.location}</p>
                <p><span className="font-semibold text-white">Description:</span> {selectedEvent.description}</p>
                {selectedEvent.registrationLink && (
                  <p><span className="font-semibold text-white">Registration:</span> <a href={selectedEvent.registrationLink} target="_blank" rel="noopener noreferrer" className="text-teal-300 hover:text-teal-200">Click here</a></p>
                )}
              </div>

              {/* Show Map if coordinates exist */}
              {showEventMap && selectedEvent.latitude && selectedEvent.longitude ? (
                <div className="mb-6">
                  <MapComponent places={[{ name: selectedEvent.title, coordinates: { lat: selectedEvent.latitude, lng: selectedEvent.longitude }, description: selectedEvent.location }]} />
                </div>
              ) : null}

              {/* Show Registrants if User is Event Organizer */}
              {user && selectedEvent.postedBy && (selectedEvent.postedBy._id === user._id || selectedEvent.postedBy === user._id) && (
                <div className="mb-6 p-4 rounded-lg bg-white/10 border border-white/20">
                  <h3 className="text-lg font-semibold text-white mb-3">
                    Registrants ({selectedEvent.registrants?.length || 0})
                  </h3>
                  {selectedEvent.registrants && selectedEvent.registrants.length > 0 ? (
                    <div className="space-y-2">
                      {selectedEvent.registrants.map((registrant, idx) => {
                        const name = typeof registrant === 'object' ? registrant.name : 'Unknown';
                        const email = typeof registrant === 'object' ? registrant.email : 'N/A';
                        return (
                          <div key={idx} className="p-3 rounded-lg bg-white/5 border border-white/10">
                            <p className="text-white font-semibold">{name}</p>
                            <p className="text-sm text-white/70">{email}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-white/60">No registrants yet</p>
                  )}
                </div>
              )}

              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => setSelectedEvent(null)}
                  className={`${glassButtonClass} flex-1 py-2 hover:bg-white/20 transition`}
                >
                  Close
                </button>
                {selectedEvent.latitude && selectedEvent.longitude && (
                  <button
                    onClick={() => setShowEventMap(!showEventMap)}
                    className="flex-1 bg-teal-500 hover:bg-teal-600 text-white py-2 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    <FiMapPin size={16} />
                    {showEventMap ? 'Hide' : 'View'} on Map
                  </button>
                )}
                {registeredEvents.has(String(selectedEvent._id)) ? (
                  <button disabled className="flex-1 bg-green-500 text-white py-2 rounded-lg cursor-not-allowed shadow-lg shadow-green-500/30">
                    Registered
                  </button>
                ) : (
                  <button
                    onClick={() => handleRegisterEvent(selectedEvent._id)}
                    className={`${glassButtonClass} flex-1 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 transition`}
                  >
                    Register Now
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Floating Post Event Button */}
        <button
          onClick={() => setShowEventForm((prev) => !prev)}
          className={`${glassButtonClass} fixed bottom-6 right-6 p-4 rounded-full font-bold text-2xl hover:scale-125 transition shadow-2xl z-50 flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400`}
          title={showEventForm ? 'Close Form' : 'Post Event'}
        >
          {showEventForm ? '✕' : '+'}
        </button>
      </div>
    </div>
  );
};

export default Events;
