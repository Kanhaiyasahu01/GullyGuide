import { useEffect, useState } from 'react';
import api from '../services/api';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ category: '', minSalary: '', maxSalary: '', company: '' });
  const [form, setForm] = useState({ title: '', company: '', salary: '', description: '', location: '', expiresAt: '' });

  useEffect(() => {
    fetchJobs();
  }, []); // Only fetch on initial mount

  const fetchJobs = async () => {
    const res = await api.get('/jobs', { params: filters });
    setJobs(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs/add', form);
      toast.success('Job posted for approval');
      setForm({ title: '', company: '', salary: '', description: '', location: '', expiresAt: '' });
    } catch (err) {
      toast.error('Error posting job');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Jobs</h1>
      <div className="mb-4">
        <input placeholder="Category" onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="p-2 border mr-2" />
        <input placeholder="Min Salary" type="number" onChange={(e) => setFilters({ ...filters, minSalary: e.target.value })} className="p-2 border mr-2" />
        <input placeholder="Max Salary" type="number" onChange={(e) => setFilters({ ...filters, maxSalary: e.target.value })} className="p-2 border mr-2" />
        <input placeholder="Company" onChange={(e) => setFilters({ ...filters, company: e.target.value })} className="p-2 border mr-2" />
        <button onClick={fetchJobs} className="bg-blue-500 text-white px-4 py-2">Filter</button>
      </div>
      <form onSubmit={handleSubmit} className="mb-8 bg-gray-100 p-4 rounded">
        <input type="text" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="text" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="number" placeholder="Salary" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="w-full p-2 mb-2 border" required />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="text" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full p-2 mb-2 border" required />
        <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="w-full p-2 mb-2 border" required />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2">Post Job</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {jobs.map(j => <JobCard key={j._id} job={j} />)}
      </div>
    </div>
  );
};

export default Jobs;