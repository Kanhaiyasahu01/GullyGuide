// src/pages/News.js
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiSearch,
  FiChevronRight,
  FiHeart,
  FiBookmark,
  FiShare2,
  FiClock,
  FiUser,
  FiSmile,
} from 'react-icons/fi';

/* ---------------------- Reusable GlassCard ---------------------- */
const GlassCard = ({ children, className = '', ...props }) => (
  <div
    className={
      'bg-white/50 backdrop-blur-md border border-gray-200 rounded-2xl p-4 shadow-md transition ' +
      className
    }
    {...props}
  >
    {children}
  </div>
);

/* ---------------------- Auto-swiping Top Carousel ---------------------- */
const TopCarousel = ({ items = [], renderSlide }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!items || items.length <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 3500);
    return () => clearInterval(t);
  }, [items]);

  if (!items || items.length === 0)
    return (
      <div className="w-full h-56 md:h-72 rounded-2xl bg-gray-200 animate-pulse" />
    );

  return (
    <div className="relative w-full h-56 md:h-72 overflow-hidden rounded-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={items[index]._id || items[index].id || index}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {renderSlide(items[index])}
        </motion.div>
      </AnimatePresence>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {items.map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full ${i === index ? 'bg-gray-800' : 'bg-gray-400'}`}
          />
        ))}
      </div>
    </div>
  );
};

/* ---------------------- News Card ---------------------- */
const NewsCard = ({ item, onOpen }) => {
  const imageUrl = item.image?.startsWith('http') 
    ? item.image 
    : `${process.env.REACT_APP_BASE_URL}${item.image}`;

  return (
    <div className="w-full">
      <GlassCard className="h-full flex flex-col justify-between">
        <div>
          <div className="h-40 rounded-lg overflow-hidden mb-3 bg-gray-100">
            {item.image ? (
              <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-600">
                No Image
              </div>
            )}
          </div>
          <h3 className="text-lg font-semibold text-black line-clamp-2">{item.title}</h3>
          <p className="text-sm text-gray-700 mt-2 line-clamp-3">{item.content}</p>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1"><FiUser /> <span>{item.author || 'Local'}</span></div>
            <div className="flex items-center gap-1"><FiClock /> <span>{item.date ? new Date(item.date).toLocaleDateString() : ''}</span></div>
          </div>
          <button
            onClick={() => onOpen(item)}
            className="text-indigo-600 font-medium flex items-center gap-1"
          >
            Read
            <FiChevronRight />
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

/* ---------------------- Modal ---------------------- */
const Modal = ({ open, onClose, children, wide = false, ariaLabel = 'modal' }) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
            aria-label="close overlay"
          />
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className={`relative z-50 w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} mx-auto`}
            role="dialog"
            aria-label={ariaLabel}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ---------------------- Main News Page ---------------------- */
const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(9);

  const [openRead, setOpenRead] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [openPost, setOpenPost] = useState(false);

  const [form, setForm] = useState({ title: '', content: '', category: '' });
  const [image, setImage] = useState(null);
  const [posting, setPosting] = useState(false);

  const [likes, setLikes] = useState({});
  const [saved, setSaved] = useState(() => {
    try {
      const s = localStorage.getItem('savedNews') || '[]';
      return new Set(JSON.parse(s));
    } catch {
      return new Set();
    }
  });

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await api.get('/news');
      const items = (res.data || []).slice().sort((a, b) => {
        const da = a.date ? new Date(a.date) : new Date(0);
        const db = b.date ? new Date(b.date) : new Date(0);
        return db - da;
      });
      setNews(items);
    } catch {
      toast.error('Failed to load news.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(['All']);
    news.forEach((n) => {
      if (n.category) set.add(n.category);
    });
    return Array.from(set);
  }, [news]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.filter((n) => {
      if (category !== 'All' && n.category !== category) return false;
      if (!q) return true;
      return (
        (n.title || '').toLowerCase().includes(q) ||
        (n.content || '').toLowerCase().includes(q) ||
        (n.category || '').toLowerCase().includes(q)
      );
    });
  }, [news, query, category]);

  const trending = useMemo(() => filtered.slice(0, 3), [filtered]);

  const openReadModal = (item) => {
    setActiveItem(item);
    setOpenRead(true);
  };
  const closeRead = () => {
    setOpenRead(false);
    setActiveItem(null);
  };

  const handleLike = (id) => {
    setLikes((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleSave = (id) => {
    const next = new Set(saved);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSaved(next);
    localStorage.setItem('savedNews', JSON.stringify(Array.from(next)));
  };

  const handleShare = async (id) => {
    const url = `${window.location.origin}/news/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
    } catch {
      toast('Press Ctrl+C to copy link', { icon: '📋' });
    }
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return toast.error('Title and content required');

    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('content', form.content);
    fd.append('category', form.category || '');
    if (image) fd.append('image', image); // must match upload.single('image')

    setPosting(true);
    try {
      const token = localStorage.getItem('token'); // get JWT token

      await api.post('/news/add', fd, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      toast.success('News submitted');
      setOpenPost(false);
      setForm({ title: '', content: '', category: '' });
      setImage(null);
      fetchNews();
    } catch (err) {
      console.error('Post news error:', err.response?.data || err.message);
      toast.error('Failed to post news');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div
        className="absolute inset-0 -z-10 bg-center bg-cover"
        style={{
          backgroundImage: "url('/assets/khutaghat.jpg')",
          filter: 'brightness(0.9) saturate(1.05)',
        }}
        aria-hidden="true"
      />

      <div className="relative container mx-auto px-4 pt-24 pb-10">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-black mb-1">Local News</h1>
            <p className="text-sm text-gray-700">Stay updated with Bilaspur’s latest stories</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded px-3 py-2 border border-gray-300">
              <FiSearch className="text-gray-600" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news..."
                className="bg-transparent outline-none text-sm text-black"
              />
            </div>
            <button
              onClick={() => setOpenPost(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition"
            >
              <FiPlus /> <span className="hidden sm:inline">Post News</span>
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div className="mb-8">
          <TopCarousel
            items={trending}
            renderSlide={(item) => (
              <a href={`/news/${item._id || item.id}`} className="block h-full">
                <GlassCard className="h-full flex flex-col md:flex-row gap-4">
                  <div className="md:w-1/3 h-40 md:h-auto rounded-lg overflow-hidden bg-gray-100">
                    {item.image ? (
                      <img src={item.image?.startsWith('http') ? item.image : `${process.env.REACT_APP_BASE_URL}${item.image}`} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-black line-clamp-2">{item.title}</h3>
                    <p className="text-sm text-gray-700 mt-2 line-clamp-4">{item.content}</p>
                  </div>
                </GlassCard>
              </a>
            )}
          />
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-full">
                  <div className="h-64 rounded-2xl bg-gray-200 animate-pulse" />
                </div>
              ))
            : filtered.slice(0, visibleCount).map((n) => (
                <NewsCard key={n._id} item={n} onOpen={openReadModal} />
              ))}
        </div>
      </div>

      {/* Post News Modal */}
      <Modal open={openPost} onClose={() => setOpenPost(false)} wide>
        <GlassCard className="p-6 max-w-3xl mx-auto">
          <h3 className="text-xl font-semibold mb-4">Post News</h3>
          <form onSubmit={handleSubmitPost} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-3 rounded-lg bg-gray-100 border border-gray-300 outline-none"
                placeholder="Enter title"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Content</label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full p-3 rounded-lg bg-gray-100 border border-gray-300 outline-none min-h-[150px]"
                placeholder="Write the full news content here..."
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full p-3 rounded-lg bg-gray-100 border border-gray-300 outline-none"
                placeholder="Ex: Events, Sports, Politics"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Upload Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="w-full mb-3"
              />
              <div className="h-32 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                {image ? (
                  <img src={URL.createObjectURL(image)} alt="preview" className="h-full object-cover rounded" />
                ) : (
                  <div className="text-xs text-gray-600">No image selected</div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpenPost(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={posting}
                className="px-6 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-500 transition"
              >
                {posting ? 'Posting...' : 'Submit News'}
              </button>
            </div>
          </form>
        </GlassCard>
      </Modal>
    </div>
  );
};

export default News;
