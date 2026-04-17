import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiMap, FiUsers, FiSearch, FiChevronRight, FiShoppingBag } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';

// ✨ GlassCard
const GlassCard = ({ children, className = '' }) => (
  <motion.div
    whileHover={{
      y: -8,
      scale: 1.05,
      boxShadow: '0 0 40px rgba(125,227,198,0.25)',
    }}
    transition={{ type: 'spring', stiffness: 250 }}
    className={
      'backdrop-blur-xl rounded-3xl p-6 border border-white/20 bg-white/10 text-white ' +
      className
    }
  >
    {children}
  </motion.div>
);

// 🔄 AutoSwipeCard
const AutoSwipeCard = ({ title, icon, link, items, renderContent }) => {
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

  if (!current) {
    return (
      <GlassCard className="w-72 h-96 flex items-center justify-center">
        No data
      </GlassCard>
    );
  }

  return (
    <div onClick={() => window.location.href = link} className="cursor-pointer">
      <GlassCard className="w-72 h-96 flex flex-col justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-bold">{title}</h3>
        </div>

        <div className="flex-1 flex items-center justify-center">
          {renderContent(current)}
        </div>
      </GlassCard>
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [news, setNews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const baseUrl =
    process.env.REACT_APP_BASE_URL ||
    process.env.REACT_APP_API_URL?.replace(/\/api$/, '') ||
    window.location.origin;

  const getImageUrl = (img) => {
    if (!img) return null;
    if (img.startsWith('http')) return img;
    return `${baseUrl}${img.startsWith('/') ? '' : '/'}${img}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [n, j, e] = await Promise.all([
          api.get('/news'),
          api.get('/jobs'),
          api.get('/events'),
        ]);

        setNews(n.data || []);
        setJobs(j.data || []);
        setEvents(e.data || []);
      } catch {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const renderCard = (item) => (
    <div className="text-center w-full">
      {item.image && (
        <img
          src={getImageUrl(item.image)}
          className="h-36 w-full object-cover rounded-xl mb-3"
        />
      )}
      <h4 className="font-semibold">{item.title}</h4>
    </div>
  );

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen relative overflow-hidden text-white" style={backgroundStyle}>

      {/* 🌌 Glow */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />

      <div className="container mx-auto px-4 pt-28 pb-10">
        <main className="space-y-16">

          {/* 🚀 HERO */}
          <section className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold">
              Discover Everything{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-purple-500 text-transparent bg-clip-text">
                Around You
              </span>
            </h1>

            <p className="mt-4 text-white/70 text-lg">
              News, Jobs, Events & Local Exploration — All in One Place
            </p>

            <div className="mt-8 flex justify-center gap-4">
              <button
                onClick={() => navigate('/news')}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
              >
                Explore Now
              </button>

              <button
                onClick={() => navigate('/tourism')}
                className="px-6 py-3 rounded-full border border-white/30 hover:bg-white/10"
              >
                Discover Places
              </button>
            </div>
          </section>

          {/* 🔥 FLASHCARDS */}
          <section>
            {loading ? (
              <div className="flex gap-6 justify-center">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-72 h-96 bg-white/10 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-6 justify-center">
                <AutoSwipeCard title="News" icon={<FiSearch />} link="/news" items={news.slice(0, 3)} renderContent={renderCard} />
                <AutoSwipeCard title="Jobs" icon={<FiUsers />} link="/jobs" items={jobs.slice(0, 3)} renderContent={renderCard} />
                <AutoSwipeCard title="Events" icon={<FiMap />} link="/events" items={events.slice(0, 3)} renderContent={renderCard} />
              </div>
            )}
          </section>

          {/* 🏙️ BILASPUR COLLAGE */}
          <section>
            <div className="mb-6">
              <h3 className="text-2xl font-semibold text-white">Life in Bilaspur</h3>
              <p className="text-white/60">A glimpse of the city around you</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[140px]">
              <div className="col-span-2 row-span-2 overflow-hidden rounded-3xl group relative">
                <img src="/assets/bilaspur1.jpg" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                <div className="absolute inset-0 bg-black/30" />
              </div>

              {[
                '/assets/bilaspur2.jpg',
                '/assets/bilaspur3.jpg',
                '/assets/bilaspur4.jpg',
                '/assets/bilaspur5.jpg',
              ].map((img, i) => (
                <div key={i} className="overflow-hidden rounded-2xl group relative">
                  <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition" />
                </div>
              ))}
            </div>
          </section>

          {/* 🌍 EXPLORE */}
          <section>
            <div className="mb-6">
              <h3 className="text-2xl font-semibold">Explore Bilaspur</h3>
              <p className="text-white/60">Discover categories that matter to you</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: 'Tourism', desc: 'Explore attractions', icon: <FiMap />, link: '/tourism' },
                { name: 'Shops', desc: 'Find nearby shops', icon: <FiShoppingBag />, link: '/shops' },
                { name: 'Jobs', desc: 'Find opportunities', icon: <FiSearch />, link: '/jobs' },
                { name: 'News', desc: 'Stay updated', icon: <FiChevronRight />, link: '/news' },
              ].map((item, i) => (
                <div key={i} onClick={() => navigate(item.link)} className="cursor-pointer group">
                  <GlassCard className="h-40 flex flex-col justify-between bg-gradient-to-br from-white/10 to-white/5 group-hover:from-cyan-500/20 group-hover:to-purple-500/20 transition">

                    <div className="flex justify-between items-center">
                      <div className="p-3 rounded-xl bg-white/10 border border-white/20">
                        {item.icon}
                      </div>
                      <FiChevronRight className="opacity-0 group-hover:opacity-100 transition" />
                    </div>

                    <div>
                      <h4 className="font-semibold text-lg">{item.name}</h4>
                      <p className="text-sm text-white/60">{item.desc}</p>
                    </div>

                  </GlassCard>
                </div>
              ))}
            </div>
          </section>

          {/* ⚡ CTA */}
          <section>
            <GlassCard className="flex flex-col md:flex-row justify-between gap-4">
              <div>
                <h4 className="text-2xl font-bold">Be part of the story</h4>
                <p className="text-white/70">Share news, jobs, and events</p>
              </div>

              <button
                onClick={() =>
                  !user || user.role === 'normal'
                    ? navigate('/apply-contributor')
                    : navigate('/events?submit=1')
                }
                className="px-6 py-3 bg-orange-500 rounded-lg"
              >
                Post Now
              </button>
            </GlassCard>
          </section>

        </main>
      </div>
    </div>
  );
};

export default Home;