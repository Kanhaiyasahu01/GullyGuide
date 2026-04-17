import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';
import { FiPlus, FiMapPin } from 'react-icons/fi';
import MapComponent from '../components/MapComponent';
import { sortPostsByContributorVotes, fetchContributorVotes } from '../utils/sortPostsByContributorVotes';

const getImageUrl = (img) => {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const baseUrl = process.env.REACT_APP_BASE_URL || process.env.REACT_APP_API_URL?.replace(/\/api$/, '') || window.location.origin;
  return `${baseUrl}${img.startsWith('/') ? '' : '/'}${img}`;
};

const Jobs = () => {
  const { user } = useAuth();
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const [jobs, setJobs] = useState([]);
  const glassButtonClass = 'transition rounded-lg border border-white/20 bg-white/10 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] text-white hover:bg-white/15';

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(59,130,246,0.25), rgba(7,10,21,0.98) 35%)`,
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
  const [filters, setFilters] = useState({ category: '', minSalary: '', maxSalary: '', company: '' });
  const [form, setForm] = useState({ title: '', company: '', salary: '', description: '', location: '', latitude: null, longitude: null, expiresAt: '', photo: null });
  const [showJobForm, setShowJobForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobMap, setShowJobMap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const jobMapPlaces = useMemo(() => {
    if (!selectedJob || !selectedJob.latitude || !selectedJob.longitude) return [];
    return [{
      name: selectedJob.title,
      coordinates: { lat: Number(selectedJob.latitude), lng: Number(selectedJob.longitude) },
      description: selectedJob.location
    }];
  }, [selectedJob]);

  useEffect(() => {
    if (!selectedJob) {
      setShowJobMap(false);
    }
  }, [selectedJob]);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyJobs, setNearbyJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationForm, setApplicationForm] = useState({
    name: '',
    dateOfBirth: '',
    address: '',
    email: '',
    phone: '',
    coverLetter: '',
    cv: null
  });

  useEffect(() => {
    fetchJobs();
  }, []); // Only fetch on initial mount

  const fetchJobs = async () => {
    try {
      const [jobsRes, votesMap] = await Promise.all([
        api.get('/jobs', { params: filters }),
        fetchContributorVotes(api)
      ]);
      
      // Sort by contributor votes (descending) and then by creation date (most recent first)
      const sortedJobs = sortPostsByContributorVotes(
        jobsRes.data || [],
        votesMap,
        'postedBy',
        'createdAt'
      );
      
      setJobs(sortedJobs);
      
      if (nearbyOnly && userLocation) {
        setNearbyJobs(filterJobsNearMe(sortedJobs, userLocation.lat, userLocation.lng));
      }
      
      // Find which jobs the current user has already applied to
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user._id && sortedJobs) {
        const applied = new Set();
        sortedJobs.forEach(job => {
          if (job.applicants && job.applicants.some(app => {
            const appId = typeof app === 'object' ? app._id : app;
            return appId === user._id;
          })) {
            applied.add(job._id);
          }
        });
        setAppliedJobs(applied);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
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

  const calculateDistanceInKm = (lat1, lon1, lat2, lon2) => {
    const toRad = (value) => value * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return 6371 * c; // Earth radius in km
  };

  const filterJobsNearMe = (jobsArray, lat, lng, maxDistance = 5) => {
    if (!jobsArray || jobsArray.length === 0) return [];
    return jobsArray.filter(job => {
      if (!job.latitude || !job.longitude) return false;
      const distance = calculateDistanceInKm(lat, lng, Number(job.latitude), Number(job.longitude));
      return distance <= maxDistance;
    });
  };

  const requestNearbyJobs = () => {
    if (!('geolocation' in navigator)) {
      toast.error('Geolocation not supported by your browser');
      setNearbyOnly(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearby = filterJobsNearMe(jobs, latitude, longitude);
        setUserLocation({ lat: latitude, lng: longitude });
        setNearbyJobs(nearby);
        setNearbyOnly(true);
        if (nearby.length === 0) {
          toast('No nearby jobs found within 5 km');
        }
      },
      (error) => {
        console.error('Unable to get location for nearby jobs:', error);
        toast.error('Unable to get your location');
        setNearbyOnly(false);
      }
    );
  };

  const toggleNearbyJobs = () => {
    if (nearbyOnly) {
      setNearbyOnly(false);
      setNearbyJobs([]);
      return;
    }
    requestNearbyJobs();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('company', form.company);
      fd.append('salary', form.salary);
      fd.append('description', form.description);
      fd.append('location', form.location);
      fd.append('expiresAt', form.expiresAt);
      if (form.latitude !== null) fd.append('latitude', form.latitude);
      if (form.longitude !== null) fd.append('longitude', form.longitude);
      if (form.photo) fd.append('photo', form.photo);

      await api.post('/jobs/add', fd);
      toast.success('Job posted for approval');
      setForm({ title: '', company: '', salary: '', description: '', location: '', latitude: null, longitude: null, expiresAt: '', photo: null });
      setShowJobForm(false);
    } catch (err) {
      console.error('Post job error:', err);
      toast.error('Error posting job');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyJob = async (jobId) => {
    if (!user) {
      toast.error('Please log in to apply for jobs');
      return;
    }

    if (appliedJobs.has(jobId)) {
      toast('You have already applied for this job');
      return;
    }

    setSelectedJob(null);
    setShowJobMap(false);
    setApplicationForm({
      name: user?.name || '',
      dateOfBirth: '',
      address: '',
      email: user?.email || '',
      phone: '',
      coverLetter: '',
      cv: null
    });
    setShowApplicationForm(jobId);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please log in to apply for jobs');
      return;
    }
    if (!showApplicationForm) {
      toast.error('Job ID is missing');
      return;
    }
    if (!applicationForm.name.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!applicationForm.dateOfBirth) {
      toast.error('Please select your date of birth');
      return;
    }
    if (!applicationForm.address.trim()) {
      toast.error('Please enter your address');
      return;
    }
    if (!applicationForm.email.trim()) {
      toast.error('Please enter your email');
      return;
    }
    if (!applicationForm.cv) {
      toast.error('Please upload your CV');
      return;
    }

    try {
      const fd = new FormData();
      fd.append('jobId', showApplicationForm);
      fd.append('name', applicationForm.name);
      fd.append('dateOfBirth', applicationForm.dateOfBirth);
      fd.append('address', applicationForm.address);
      fd.append('email', applicationForm.email);
      fd.append('phone', applicationForm.phone);
      fd.append('coverLetter', applicationForm.coverLetter);
      fd.append('cv', applicationForm.cv);

      await api.post('/applications', fd);
      toast.success('Application submitted successfully!');
      setAppliedJobs(prev => new Set([...prev, showApplicationForm]));
      setShowApplicationForm(false);
      setSelectedJob(null);
      setApplicationForm({
        name: '',
        dateOfBirth: '',
        address: '',
        email: '',
        phone: '',
        coverLetter: '',
        cv: null
      });
      fetchJobs();
    } catch (err) {
      console.error('Application error:', err);
      const errorMsg = err.response?.data?.error || err.response?.data?.details || err.message || 'Failed to submit application';
      toast.error(errorMsg);
    }
  };

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen pt-24 pb-8 px-4 sm:px-6 lg:px-8 relative" style={backgroundStyle}>
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-bold mb-2 text-white">Jobs</h1>
        <p className="text-white/80 max-w-2xl">Discover local job listings and apply to the best local opportunities.</p>
      </div>
      
      <div className="w-full max-w-6xl mx-auto">

      <div className="mb-6 w-full max-w-4xl mx-auto">
  <div className="flex flex-wrap justify-center gap-3">
    <input
      placeholder="Category"
      onChange={(e) => setFilters({ ...filters, category: e.target.value })}
      className="w-44 p-2 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
    />
    <input
      placeholder="Min Salary"
      type="number"
      onChange={(e) => setFilters({ ...filters, minSalary: e.target.value })}
      className="w-44 p-2 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
    />
    <input
      placeholder="Max Salary"
      type="number"
      onChange={(e) => setFilters({ ...filters, maxSalary: e.target.value })}
      className="w-44 p-2 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
    />
    <input
      placeholder="Company"
      onChange={(e) => setFilters({ ...filters, company: e.target.value })}
      className="w-44 p-2 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
    />
    <button
      onClick={fetchJobs}
      className={`${glassButtonClass} px-5 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105`}
    >
      Filter
    </button>
    <button
      onClick={toggleNearbyJobs}
      className={`${glassButtonClass} px-5 py-2 ${nearbyOnly ? 'bg-green-600' : 'bg-green-500 hover:bg-green-600'}`}
    >
      {nearbyOnly ? 'Showing Nearby' : 'Show Nearby'}
    </button>
  </div>
</div>

      {/* Post Job Form Modal */}
      {showJobForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
          <div className="relative w-full max-w-2xl bg-white/12 border border-white/25 backdrop-blur-xl rounded-3xl p-8">
            <button
              type="button"
              onClick={() => setShowJobForm(false)}
              className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center transition"
              aria-label="Close job registration"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold mb-4 text-white">Post a New Job</h2>
            <form
              onSubmit={handleSubmit}
              className="w-full rounded-2xl shadow-lg bg-white/12 border border-white/25 p-6 flex flex-col backdrop-blur-xl"
            >
              <input
                type="text"
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-2 mb-3 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
                required
              />

          <input
            type="text"
            placeholder="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="w-full p-2 mb-3 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
            required
          />

          <input
            type="number"
            placeholder="Salary"
            value={form.salary}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            className="w-full p-2 mb-3 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
            required
          />

          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full p-2 mb-3 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
            rows="3"
            required
          />

          <input
            type="text"
            placeholder="Location Name"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full p-2 mb-3 rounded-lg border border-white/30 text-white bg-white/20 placeholder:text-white/60"
            required
          />

          <button
            type="button"
            onClick={getExactLocation}
            className={`${glassButtonClass} w-full p-2 mb-3 bg-green-500 text-white hover:bg-green-600 flex items-center justify-center gap-2 disabled:opacity-50`}
            disabled={gettingLocation}
          >
            <FiMapPin size={18} />
            {gettingLocation ? 'Getting Location...' : 'Get Exact Location'}
          </button>

          {form.latitude && form.longitude && (
            <div className="w-full p-2 mb-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-sm">
              📍 Lat: {form.latitude.toFixed(4)}, Lng: {form.longitude.toFixed(4)}
            </div>
          )}

          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="w-full p-2 mb-4 rounded-lg border border-white/30 text-white bg-white/20"
            required
          />

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setForm({ ...form, photo: e.target.files[0] })}
            className="w-full p-2 mb-4 rounded-lg border border-white/30 text-white bg-white/20"
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowJobForm(false)}
              className={`${glassButtonClass} flex-1 py-2 hover:bg-white/20 disabled:opacity-50`}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${glassButtonClass} flex-1 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 disabled:opacity-50`}
              disabled={loading}
            >
              {loading ? 'Posting...' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(nearbyOnly ? nearbyJobs : jobs).map((j) => (
          <JobCard
            key={j._id}
            job={j}
            onViewDetails={() => setSelectedJob(j)}
          />
        ))}
      </div>
      </div>

      {/* Application Form Modal */}
      {showApplicationForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-60 flex items-center justify-center p-4 overflow-auto">
          <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-8 max-w-2xl w-full my-8">
            <h2 className="text-2xl font-bold text-white mb-6">Apply for Job</h2>
            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  value={applicationForm.name}
                  onChange={(e) => setApplicationForm({ ...applicationForm, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={applicationForm.dateOfBirth}
                  onChange={(e) => setApplicationForm({ ...applicationForm, dateOfBirth: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">Address *</label>
                <textarea
                  required
                  value={applicationForm.address}
                  onChange={(e) => setApplicationForm({ ...applicationForm, address: e.target.value })}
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
                  value={applicationForm.email}
                  onChange={(e) => setApplicationForm({ ...applicationForm, email: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={applicationForm.phone}
                  onChange={(e) => setApplicationForm({ ...applicationForm, phone: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Enter your phone number"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">Upload CV (PDF, DOC, DOCX) *</label>
                <div className="relative">
                  <input
                    type="file"
                    required
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setApplicationForm({ ...applicationForm, cv: e.target.files?.[0] || null })}
                    className="block w-full text-sm text-white/50
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-gradient-to-r file:from-orange-500 file:via-orange-400 file:to-yellow-400
                      file:text-white file:cursor-pointer
                      hover:file:brightness-110"
                  />
                </div>
                {applicationForm.cv && (
                  <p className="text-sm text-teal-300 mt-2">✓ {applicationForm.cv.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">Cover Letter</label>
                <textarea
                  value={applicationForm.coverLetter}
                  onChange={(e) => setApplicationForm({ ...applicationForm, coverLetter: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder:text-white/50 outline-none resize-none focus:ring-2 focus:ring-white/50"
                  placeholder="Tell us why you're interested in this position (optional)"
                  rows="3"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowApplicationForm(false)}
                  className={`${glassButtonClass} flex-1 py-2 hover:bg-white/20 transition`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`${glassButtonClass} flex-1 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 font-semibold`}
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
          <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-8 max-w-2xl w-full my-8">
            {selectedJob.image && (
              <img src={getImageUrl(selectedJob.image)} alt={selectedJob.title} className="w-full h-48 object-cover rounded-lg mb-4" />
            )}
            <h2 className="text-2xl font-bold text-white mb-4">{selectedJob.title}</h2>
            <div className="space-y-3 text-white/90 mb-6">
              <p><span className="font-semibold text-white">Company:</span> {selectedJob.company}</p>
              <p><span className="font-semibold text-white">Salary:</span> {selectedJob.salary ? `₹${selectedJob.salary}` : 'Negotiable'}</p>
              <p><span className="font-semibold text-white">Location:</span> {selectedJob.location}</p>
              <p><span className="font-semibold text-white">Description:</span> {selectedJob.description}</p>
              <p><span className="font-semibold text-white">Expires:</span> {selectedJob.expiresAt ? new Date(selectedJob.expiresAt).toLocaleDateString() : 'N/A'}</p>
            </div>

            {/* Show Map if coordinates exist */}
            {showJobMap && selectedJob.latitude && selectedJob.longitude ? (
              <div className="mb-6">
                <MapComponent places={jobMapPlaces} />
              </div>
            ) : null}

            {/* Show Applicants if User is Job Poster */}
            {user && selectedJob.postedBy && (selectedJob.postedBy._id === user._id || selectedJob.postedBy === user._id) && (
              <div className="mb-6 p-4 rounded-lg bg-white/10 border border-white/20">
                <h3 className="text-lg font-semibold text-white mb-3">
                  Applicants ({selectedJob.applicants?.length || 0})
                </h3>
                {selectedJob.applicants && selectedJob.applicants.length > 0 ? (
                  <div className="space-y-2">
                    {selectedJob.applicants.map((applicant, idx) => {
                      const name = typeof applicant === 'object' ? applicant.name : 'Unknown';
                      const email = typeof applicant === 'object' ? applicant.email : 'N/A';
                      return (
                        <div key={idx} className="p-3 rounded-lg bg-white/5 border border-white/10">
                          <p className="text-white font-semibold">{name}</p>
                          <p className="text-sm text-white/70">{email}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-white/60">No applicants yet</p>
                )}
              </div>
            )}

            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => {
                  setSelectedJob(null);
                  setShowJobMap(false);
                }}
                className={`${glassButtonClass} flex-1 py-2 hover:bg-white/20 transition`}
              >
                Close
              </button>
              {selectedJob.latitude && selectedJob.longitude && (
                <button
                  onClick={() => setShowJobMap(!showJobMap)}
                  className={`${glassButtonClass} flex-1 py-2 bg-teal-500 hover:bg-teal-600 flex items-center justify-center gap-2`}
                >
                  <FiMapPin size={16} />
                  {showJobMap ? 'Hide' : 'View'} on Map
                </button>
              )}
              {/* Show Apply Button only if user is NOT the job poster */}
              {!user || !selectedJob.postedBy || (selectedJob.postedBy._id !== user._id && selectedJob.postedBy !== user._id) ? (
                <button
                  onClick={() => handleApplyJob(selectedJob._id)}
                  disabled={appliedJobs.has(selectedJob._id)}
                  className={`${glassButtonClass} flex-1 py-2 transition ${
                    appliedJobs.has(selectedJob._id)
                      ? 'bg-green-500/50 text-white cursor-not-allowed'
                      : 'bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white hover:scale-105'
                  }`}
                >
                  {appliedJobs.has(selectedJob._id) ? '✓ Applied' : 'Apply Now'}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Floating Post Job Button */}
      <button
        onClick={() => setShowJobForm((prev) => !prev)}
        className={`${glassButtonClass} fixed bottom-6 right-6 p-4 rounded-full font-bold text-2xl hover:scale-125 transition shadow-2xl z-50 flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400`}
        title={showJobForm ? 'Close Form' : 'Post Job'}
      >
        {showJobForm ? '✕' : '+'}
      </button>
    </div>
  );
};

export default Jobs;
