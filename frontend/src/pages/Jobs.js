import { useEffect, useState } from 'react';
import api from '../services/api';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  const [filters, setFilters] = useState({
    category: '',
    minSalary: '',
    maxSalary: '',
    company: ''
  });

  const [form, setForm] = useState({
    title: '',
    company: '',
    salary: '',
    description: '',
    location: '',
    expiresAt: ''
  });

  // ✅ RESTORED
  const [image, setImage] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const res = await api.get('/jobs', { params: filters });
    setJobs(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ FormData for image upload
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      fd.append(key, value);
    });
    if (image) fd.append('photo', image); // Changed from 'image' to 'photo' to match backend

    try {
      await api.post('/jobs/add', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Job posted for approval');
      setShowPopup(false);
      setForm({
        title: '',
        company: '',
        salary: '',
        description: '',
        location: '',
        expiresAt: ''
      });
      setImage(null);
    } catch {
      toast.error('Error posting job');
    }
  };

  return (
    <div
      className="
        min-h-screen px-6 pb-10 pt-[7rem]
        bg-gradient-to-br from-indigo-50 via-cyan-50 to-emerald-50
        dark:from-gray-900 dark:via-gray-950 dark:to-black
      "
    >
      <div className="max-w-7xl mx-auto">

        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
          Jobs Available
        </h2>

        {/* FILTER BAR (unchanged) */}
        <div className="mb-8 rounded-2xl p-4 bg-white/70 dark:bg-gray-900/80 border dark:border-gray-700">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input className="ios-input" placeholder="Category"
              onChange={(e) => setFilters({ ...filters, category: e.target.value })} />
            <input className="ios-input" placeholder="Company"
              onChange={(e) => setFilters({ ...filters, company: e.target.value })} />
            <input className="ios-input" type="number" placeholder="Min Salary"
              onChange={(e) => setFilters({ ...filters, minSalary: e.target.value })} />
            <input className="ios-input" type="number" placeholder="Max Salary"
              onChange={(e) => setFilters({ ...filters, maxSalary: e.target.value })} />
          </div>

          <div className="flex justify-center mt-5">
            <button
              onClick={fetchJobs}
              className="px-8 py-2.5 rounded-full text-white bg-gradient-to-r from-indigo-600 to-cyan-500"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* JOB LIST */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {jobs.slice(0, 3).map(j => <JobCard key={j._id} job={j} />)}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {jobs.slice(3).map(j => <JobCard key={j._id} job={j} />)}
        </div>
      </div>

      {/* JOB POSTING BUTTON */}
      <button
        onClick={() => setShowPopup(true)}
        className="fixed top-[7rem] right-6 z-40 px-7 py-3 rounded-full text-white bg-gradient-to-r from-indigo-600 to-cyan-600"
      >
        Job Posting
      </button>

      {/* POPUP */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl max-w-xl w-full relative">

            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-3 right-3 text-gray-500"
            >
              ✕
            </button>

            <h3 className="text-sm font-semibold mb-3 text-indigo-700 dark:text-white">
              Job Posting
            </h3>

            <form onSubmit={handleSubmit} className="grid gap-3">

              {/* existing fields */}
              <input className="ios-input dark:bg-gray-800" placeholder="Job Title"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input className="ios-input dark:bg-gray-800" placeholder="Company"
                value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <input type="number" className="ios-input dark:bg-gray-800" placeholder="Salary"
                value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
              <input className="ios-input dark:bg-gray-800" placeholder="Location"
                value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              <input type="date" className="ios-input dark:bg-gray-800"
                value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />

              <textarea className="ios-input h-20 dark:bg-gray-800" placeholder="Job Description"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

              {/* ✅ IMAGE UPLOAD RESTORED */}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />

              {image && (
                <img
                  src={URL.createObjectURL(image)}
                  alt="preview"
                  className="h-24 rounded-lg object-cover"
                />
              )}

              <button className="w-full py-2.5 rounded-xl text-white bg-gradient-to-r from-indigo-600 to-cyan-500">
                Submit Job
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
