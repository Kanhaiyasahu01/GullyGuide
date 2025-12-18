// src/pages/News.js
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiSearch,
  FiChevronRight,
  FiClock,
  FiUser,
} from 'react-icons/fi';

/* ---------------------- GlassCard ---------------------- */
const GlassCard = ({ children, className = '', ...props }) => (
  <div
    className={`
      bg-white/70 dark:bg-gray-900/80
      backdrop-blur-xl border border-gray-200 dark:border-gray-700
      rounded-2xl p-4 shadow-md
      dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)]
      transition
      ${className}
    `}
    {...props}
  >
    {children}
  </div>
);

/* ---------------------- Modal ---------------------- */
const Modal = ({ open, onClose, children, wide = false }) => (
  <AnimatePresence>
    {open && (
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <button
          className="absolute inset-0 bg-black/50"
          onClick={onClose}
        />
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 10, opacity: 0 }}
          className={`relative z-50 w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}
        >
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

/* ---------------------- News Card ---------------------- */
const NewsCard = ({ item }) => {
  const imageUrl = item.image?.startsWith('http')
    ? item.image
    : `${process.env.REACT_APP_BASE_URL}${item.image}`;

  return (
    <GlassCard className="h-full flex flex-col justify-between">
      <div>
        <div className="h-40 rounded-lg overflow-hidden mb-3 bg-gray-100 dark:bg-gray-800">
          {item.image ? (
            <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              No Image
            </div>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-800 dark:text-white line-clamp-2">
          {item.title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-3">
          {item.content}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1"><FiUser /> {item.author || 'Local'}</div>
          <div className="flex items-center gap-1"><FiClock /> {item.date ? new Date(item.date).toLocaleDateString() : ''}</div>
        </div>
        <a
          href={`/news/${item._id}`}
          className="text-indigo-600 dark:text-cyan-400 font-medium flex items-center gap-1"
        >
          Read <FiChevronRight />
        </a>
      </div>
    </GlassCard>
  );
};

/* ---------------------- Main Page ---------------------- */
const News = () => {
  const [news, setNews] = useState([]);
  const [query, setQuery] = useState('');
  const [openPost, setOpenPost] = useState(false);
  const [posting, setPosting] = useState(false);

  const [form, setForm] = useState({ title: '', content: '', category: '' });
  const [image, setImage] = useState(null);

  const fetchNews = async () => {
    const res = await api.get('/news');
    setNews(res.data || []);
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return news.filter(
      n =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [news, query]);

  const handleSubmitPost = async (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('content', form.content);
    fd.append('category', form.category);
    if (image) fd.append('image', image);

    try {
      setPosting(true);
      const token = localStorage.getItem('token');

      await api.post('/news/add', fd, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success('News submitted');
      setOpenPost(false);
      setForm({ title: '', content: '', category: '' });
      setImage(null);
      fetchNews();
    } catch {
      toast.error('Failed to post news');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="
      min-h-screen pt-24 pb-10 px-4
      bg-gradient-to-br from-indigo-50 via-cyan-50 to-emerald-50
      dark:from-gray-900 dark:via-gray-950 dark:to-black
    ">
      <div className="container mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Local News
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Stay updated with Bilaspur’s latest stories
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/70 dark:bg-gray-900/70 border rounded px-3 py-2">
              <FiSearch />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news..."
                className="bg-transparent outline-none text-sm"
              />
            </div>

            <button
              onClick={() => setOpenPost(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
            >
              <FiPlus /> Post News
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(n => (
            <NewsCard key={n._id} item={n} />
          ))}
        </div>
      </div>

      {/* Post News Modal */}
      <Modal open={openPost} onClose={() => setOpenPost(false)} wide>
        <GlassCard className="p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
            Post News
          </h3>

          <form onSubmit={handleSubmitPost} className="space-y-4">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Title"
              className="w-full p-3 rounded bg-gray-100 dark:bg-gray-800"
              required
            />

            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Content"
              className="w-full p-3 rounded bg-gray-100 dark:bg-gray-800 min-h-[150px]"
              required
            />

            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Category"
              className="w-full p-3 rounded bg-gray-100 dark:bg-gray-800"
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpenPost(false)}
                className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={posting}
                className="px-6 py-2 rounded bg-teal-600 text-white"
              >
                {posting ? 'Posting...' : 'Submit'}
              </button>
            </div>
          </form>
        </GlassCard>
      </Modal>
    </div>
  );
};

export default News;
