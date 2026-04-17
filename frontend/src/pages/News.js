// src/pages/News.js
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { sortPostsByContributorVotes, fetchContributorVotes } from '../utils/sortPostsByContributorVotes';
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
  FiGlobe,
  FiFlag,
  FiMapPin,
  FiMusic,
  FiStar,
  FiHome,
  FiFileText,
} from 'react-icons/fi';

/* ---------------------- Reusable GlassCard ---------------------- */
const GlassCard = ({ children, className = '', ...props }) => (
  <motion.div
    whileHover={{ scale: 1.03, boxShadow: '0 0 24px 4px rgba(255, 255, 255, 0.1)' }}
    className={
      'relative rounded-2xl p-4 shadow-xl transition-all overflow-hidden backdrop-blur-xl ' +
      className
    }
    style={{ background: 'rgba(255, 255, 255, 0.12)', border: '1.5px solid rgba(255, 255, 255, 0.25)' }}
    {...props}
  >
    {children}
  </motion.div>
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
}

/* ---------------------- News Card ---------------------- */
const categoryIcons = {
  News: FiGlobe,
  Politics: FiFlag,
  Travel: FiMapPin,
  Entertainment: FiMusic,
  Sports: FiStar,
  Local: FiHome,
};

const CategoryBadge = ({ category }) => {
  const Icon = categoryIcons[category] || FiFileText;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[11px] font-semibold text-white/80">
      <Icon className="w-3.5 h-3.5" />
      {category}
    </span>
  );
};

const NewsCard = ({ item, onOpen }) => {
  const imageUrl = item.image?.startsWith('http')
    ? item.image
    : `${process.env.REACT_APP_BASE_URL}${item.image}`;

  return (
    <div className="w-full max-w-xs mx-auto">
      <GlassCard className="h-full flex flex-col justify-between p-4 rounded-[2rem] border-white/20 bg-white/10">
        <div>
          <div className="h-28 rounded-[1.5rem] overflow-hidden mb-3 flex items-center justify-center bg-white/10">
            {item.image ? (
              <img
                src={imageUrl}
                alt={item.title}
                className="w-full h-full object-cover scale-105 hover:scale-110 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-white/50">
                No Image
              </div>
            )}
          </div>

          {item.category && <CategoryBadge category={item.category} />}
          <h3 className="text-base font-semibold text-white mt-3">
            {item.title}
          </h3>
          <p className="text-xs text-white/80 mt-2 line-clamp-2">
            {item.content}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between text-[10px] text-white/70">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <FiUser className="text-[10px]" />
              <span>{item.createdBy?.name || 'Local'}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiClock className="text-[10px]" />
              <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
            </div>
          </div>

          <button
            onClick={() => onOpen(item)}
            className="text-white font-medium flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 shadow-md hover:scale-105 hover:shadow-lg transition"
          >
            Read
            <FiChevronRight className="text-xs" />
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
            className="absolute inset-0 bg-gradient-to-br from-black/60 via-indigo-900/40 to-teal-900/40 backdrop-blur-sm"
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
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const backgroundStyle = useMemo(() => ({
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(56,189,248,0.2), rgba(7,10,21,0.98) 20%), linear-gradient(to bottom right, #020617, #04121f, #020617)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }), [cursorPos]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - top) / height) * 100));
    setCursorPos({ x, y });
  };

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
      const [newsRes, votesMap] = await Promise.all([
        api.get('/news'),
        fetchContributorVotes(api)
      ]);
      
      // Sort by contributor votes (descending) and then by creation date (most recent first)
      const sortedNews = sortPostsByContributorVotes(
        newsRes.data || [],
        votesMap,
        'createdBy',
        'createdAt'
      );
      setNews(sortedNews);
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
      // Don't manually set headers with FormData - let axios handle Content-Type
      await api.post('/news/', fd);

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
    <div onMouseMove={handleMouseMove} className="min-h-screen relative overflow-hidden text-white" style={backgroundStyle}>
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.05),transparent_35%)] pointer-events-none" />

      <div className="relative container mx-auto px-4 pt-24 pb-10">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] mb-1">
              Local News
            </h1>
            <p className="text-sm text-white/80">Stay updated with GullyGuide's latest stories</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/30 rounded-xl px-3 py-2 border border-white/30 shadow-inner">
              <FiSearch className="text-white" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news..."
                className="bg-transparent outline-none text-sm text-white placeholder:text-white/60"
              />
            </div>
            <button
              onClick={() => setOpenPost(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition"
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
              <Link to={`/news/${item._id || item.id}`} className="block h-full">
                <GlassCard className="h-full flex flex-col md:flex-row gap-4 rounded-[2rem] border border-white/10 shadow-[0_20px_80px_rgba(8,18,52,0.25)] bg-white/10">
                  <div className="md:w-1/3 h-40 md:h-auto rounded-lg overflow-hidden bg-white/10 flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image?.startsWith('http') ? item.image : `${process.env.REACT_APP_BASE_URL}${item.image}`} alt={item.title} className="w-full h-full object-cover scale-105 hover:scale-110 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/50">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-teal-300 line-clamp-2 drop-shadow-[0_2px_12px_rgba(127,90,240,0.15)]">{item.title}</h3>
                    <p className="text-sm text-white/80 mt-2 line-clamp-4">{item.content}</p>
                  </div>
                </GlassCard>
              </Link>
            )}
          />
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-full">
                  <div className="h-64 rounded-2xl bg-gradient-to-br from-indigo-400/20 to-fuchsia-400/10 animate-pulse" />
                </div>
              ))
            : filtered.slice(0, visibleCount).map((n) => (
                <NewsCard key={n._id} item={n} onOpen={openReadModal} />
              ))}
        </div>
      </div>

      {/* Post News Modal */}
<Modal open={openPost} onClose={() => setOpenPost(false)}>
  <GlassCard className="p-4 max-w-md mx-auto rounded-2xl border-2 border-white/25 bg-white/12 backdrop-blur-2xl shadow-2xl">
    <div className="text-center mb-4">
      <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-400 flex items-center justify-center text-white text-2xl mb-2 shadow-lg animate-pulse">
        <FiSmile />
      </div>
      <h3 className="text-xl font-extrabold text-white">Post News</h3>
      <p className="text-xs text-white/70">Share a local update</p>
    </div>

    <form onSubmit={handleSubmitPost} className="space-y-3">
      <div>
        <label className="block text-xs text-white/80 mb-1 font-semibold">Title</label>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-white/20 border border-white/30 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/50"
          placeholder="Enter title"
          required
        />
      </div>

      <div>
        <label className="block text-xs text-white/80 mb-1 font-semibold">Content</label>
        <textarea
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-white/20 border border-white/30 text-sm text-white placeholder:text-white/40 outline-none resize-none focus:ring-2 focus:ring-white/50"
          placeholder="Write news..."
          rows="4"
          required
        />
      </div>

      <div>
        <label className="block text-xs text-white/80 mb-1 font-semibold">Category</label>
        <input
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-white/20 border border-white/30 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/50"
          placeholder="Category"
        />
      </div>

      <div>
        <label className="block text-xs text-white/80 mb-1 font-semibold">Upload Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full text-xs text-white"
        />

        <div className="mt-2 h-20 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden border border-white/25">
          {image ? (
            <img
              src={URL.createObjectURL(image)}
              alt="preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="text-[11px] text-white/50">No image selected</div>
          )}
        </div>
      </div>

      <div className="flex justify-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setOpenPost(false)}
          className="px-4 py-2 rounded-xl bg-white/25 text-white text-sm font-semibold hover:bg-white/35 border border-white/30 shadow"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={posting}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white text-sm font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition"
        >
          {posting ? 'Posting...' : 'Submit'}
        </button>
      </div>
    </form>
  </GlassCard>
</Modal>

      {/* Read News Modal */}
      <Modal open={openRead} onClose={closeRead} wide ariaLabel="news details">
        {activeItem && (
          <GlassCard className="p-6 max-w-4xl mx-auto rounded-2xl border-2 border-white/25 bg-white/12 backdrop-blur-2xl shadow-2xl">
            <div className="space-y-4">
              {/* Image */}
              <div className="h-80 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center">
                {activeItem.image ? (
                  <img
                    src={activeItem.image?.startsWith('http') ? activeItem.image : `${process.env.REACT_APP_BASE_URL}${activeItem.image}`}
                    alt={activeItem.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/50">
                    No Image
                  </div>
                )}
              </div>

              {/* Content */}
              <div>
                <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-teal-300 mb-3">
                  {activeItem.title}
                </h2>
                
                <div className="flex gap-4 text-sm text-white/70 mb-4">
                  <div className="flex items-center gap-1">
                    <FiUser className="text-sm" />
                    <span>{activeItem.createdBy?.name || 'Local'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FiClock className="text-sm" />
                    <span>{activeItem.createdAt ? new Date(activeItem.createdAt).toLocaleDateString() : ''}</span>
                  </div>
                  {activeItem.category && (
                    <div className="px-2 py-1 bg-white/20 rounded-full text-xs text-white/80">
                      {activeItem.category}
                    </div>
                  )}
                </div>

                <p className="text-white/90 leading-relaxed whitespace-pre-wrap">
                  {activeItem.content}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/20">
                <button
                  onClick={() => handleLike(activeItem._id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/20 text-white hover:bg-white/30 transition text-sm"
                >
                  <FiHeart /> Like ({likes[activeItem._id] || 0})
                </button>
                <button
                  onClick={() => handleSave(activeItem._id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/20 text-white hover:bg-white/30 transition text-sm"
                >
                  <FiBookmark /> {saved.has(activeItem._id) ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={() => handleShare(activeItem._id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/20 text-white hover:bg-white/30 transition text-sm"
                >
                  <FiShare2 /> Share
                </button>
                <button
                  onClick={closeRead}
                  className="ml-auto px-4 py-2 rounded-lg bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white font-semibold hover:scale-105 transition text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </GlassCard>
        )}
      </Modal>
    </div>
  );
};
export default News;
