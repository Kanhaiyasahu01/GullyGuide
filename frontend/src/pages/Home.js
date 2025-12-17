import { useEffect, useRef, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMap, FiUsers, FiChevronRight } from 'react-icons/fi';

// ✨ Enhanced GlassCard with built-in hover animation
const GlassCard = ({ children, className = '' }) => (
  <motion.div
    whileHover={{
      y: -8,
      scale: 1.04,
      boxShadow: '0 12px 25px rgba(0,0,0,0.25)',
      filter: 'brightness(1.05)',
    }}
    transition={{ type: 'spring', stiffness: 250, damping: 18 }}
    className={
      'bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-4 shadow-xl transition hover:shadow-2xl ' +
      className
    }
    style={{
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
    }}
  >
    {children}
  </motion.div>
);

// 🔄 Auto-swiping Flashcard (for News, Jobs, Events)
const AutoSwipeCard = ({ title, icon, link, items, renderContent, color }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length > 1) {
      const interval = setInterval(() => {
        setIndex((i) => (i + 1) % Math.min(3, items.length));
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [items]);

  const current = items[index];

  return (
    <motion.a
      href={link}
      whileHover={{
        y: -8,
        scale: 1.04,
        boxShadow: '0 12px 25px rgba(0, 0, 0, 0.25)',
        filter: 'brightness(1.05)',
      }}
      transition={{ type: 'spring', stiffness: 250, damping: 18 }}
      className="group w-72 h-[400px] md:w-80 md:h-[420px] flex-shrink-0 cursor-pointer"
    >
      <GlassCard className="relative h-full flex flex-col justify-between hover:backdrop-blur-2xl hover:bg-white/25 transition-all duration-300">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`p-2 rounded-full ${color}`}>{icon}</span>
          <h2 className="text-lg font-semibold text-black">{title}</h2>
        </div>

        {/* Swiping Content */}
        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div
                key={current._id || current.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                {renderContent(current)}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center text-gray-600"
              >
                No content
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlassCard>
    </motion.a>
  );
};

const Home = () => {
  const [news, setNews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bgOffset, setBgOffset] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const [newsRes, jobsRes, eventsRes] = await Promise.all([
          api.get('/news'),
          api.get('/jobs'),
          api.get('/events'),
        ]);
        if (!mounted) return;
        setNews(newsRes.data || []);
        setJobs(jobsRes.data || []);
        setEvents(eventsRes.data || []);
      } catch (err) {
        console.error('Home fetch error:', err);
        toast.error('Failed to load data — check backend.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => (mounted = false);
  }, []);

  useEffect(() => {
    const onScroll = () => setBgOffset((window.scrollY || 0) * 0.25);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // --- Card content renderers ---
  const renderNewsCard = (n) => {
    const imageUrl = n.image?.startsWith('http') 
      ? n.image 
      : `${process.env.REACT_APP_BASE_URL}${n.image}`;
    
    return (
      <div>
        <div className="h-40 rounded-lg overflow-hidden mb-3 bg-gray-100">
          {n.image ? (
            <img src={imageUrl} alt={n.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            No Image
          </div>
        )}
      </div>
        <h3 className="text-base font-semibold text-black line-clamp-2">{n.title}</h3>
        <p className="text-sm text-gray-800 mt-2 line-clamp-3">{n.content}</p>
      </div>
    );
  };

  const renderJobCard = (j) => (
    <div>
      <h3 className="text-base font-semibold text-black mb-1">{j.title}</h3>
      <p className="text-sm text-gray-700 line-clamp-3">{j.description}</p>
      <div className="mt-3 text-xs text-gray-600">
        {j.company} — {j.location || 'Bilaspur'}
      </div>
    </div>
  );

  const renderEventCard = (e) => (
    <div>
      <h3 className="text-base font-semibold text-black mb-1">{e.title}</h3>
      <p className="text-xs text-gray-600 mb-2">
        {e.date ? new Date(e.date).toLocaleDateString() : ''}
      </p>
      <p className="text-sm text-gray-800 line-clamp-3">{e.description}</p>
      <div className="mt-3 text-xs text-gray-600">{e.location || 'Bilaspur'}</div>
    </div>
  );

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div
        className="absolute inset-0 -z-10 bg-center bg-cover"
        style={{
          backgroundImage: "url('/assets/bilaspur-bg.jpg')",
          transform: `translateY(${bgOffset * -0.02}px)`,
          filter: 'brightness(0.8) saturate(1.1)',
        }}
      />
      <div
        className="absolute inset-0 -z-9 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(63,94,251,0.25) 0%, rgba(20,184,166,0.25) 60%, rgba(255,255,255,0.6) 100%)',
        }}
      />

      <div className="relative container mx-auto px-4 pt-28 pb-10">
        <main className="space-y-10">
          {/* 🔥 Flashcard Row */}
          <section>
            {loading ? (
              <div className="flex gap-6 justify-center">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-72 h-[400px] bg-gray-200 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-6 justify-center">
                <AutoSwipeCard
                  title="Trending News"
                  icon={<FiSearch className="text-indigo-700" />}
                  link="/news"
                  items={news.slice(0, 3)}
                  renderContent={renderNewsCard}
                  color="bg-indigo-100"
                />
                <AutoSwipeCard
                  title="Latest Jobs"
                  icon={<FiUsers className="text-teal-700" />}
                  link="/jobs"
                  items={jobs.slice(0, 3)}
                  renderContent={renderJobCard}
                  color="bg-teal-100"
                />
                <AutoSwipeCard
                  title="Upcoming Events"
                  icon={<FiMap className="text-indigo-700" />}
                  link="/events"
                  items={events.slice(0, 3)}
                  renderContent={renderEventCard}
                  color="bg-indigo-100"
                />
              </div>
            )}
          </section>

          {/* Explore & CTA Sections — now animated too */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-black">Explore Bilaspur</h3>
              <p className="text-sm text-gray-700">Quick links to the most-loved sections</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <a href="/tourism" className="group">
                <GlassCard className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <FiMap className="text-2xl text-black" />
                  </div>
                  <div>
                    <div className="text-black font-semibold">Tourism</div>
                    <div className="text-sm text-gray-700">Best places & map</div>
                  </div>
                </GlassCard>
              </a>
              <a href="/community" className="group">
                <GlassCard className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <FiUsers className="text-2xl text-black" />
                  </div>
                  <div>
                    <div className="text-black font-semibold">Community Forum</div>
                    <div className="text-sm text-gray-700">Ask questions & share tips</div>
                  </div>
                </GlassCard>
              </a>
              <a href="/jobs" className="group">
                <GlassCard className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <FiSearch className="text-2xl text-black" />
                  </div>
                  <div>
                    <div className="text-black font-semibold">Jobs</div>
                    <div className="text-sm text-gray-700">Find local opportunities</div>
                  </div>
                </GlassCard>
              </a>
              <a href="/news" className="group">
                <GlassCard className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <FiChevronRight className="text-2xl text-black" />
                  </div>
                  <div>
                    <div className="text-black font-semibold">Local News</div>
                    <div className="text-sm text-gray-700">Stay informed</div>
                  </div>
                </GlassCard>
              </a>
            </div>
          </section>

          <section className="mt-6">
            <GlassCard className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-2xl font-bold text-black">Be part of the story</h4>
                <p className="text-gray-800 mt-2">
                  Share news, post jobs, and host events — help Bilaspur stay connected.
                </p>
              </div>
              <div className="flex gap-3">
                <a
                  href="/community"
                  className="px-5 py-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-white font-medium"
                >
                  Post Now
                </a>
                <a
                  href="/register"
                  className="px-5 py-3 rounded-lg bg-white/20 hover:bg-white/30 text-black font-medium border border-white/40"
                >
                  Join Community
                </a>
              </div>
            </GlassCard>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Home;
