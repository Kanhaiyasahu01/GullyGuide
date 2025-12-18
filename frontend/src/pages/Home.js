import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMap, FiUsers, FiChevronRight } from 'react-icons/fi';

/* =======================
   GLASS CARD (THEME ONLY)
======================= */
const GlassCard = ({ children, className = '' }) => (
  <motion.div
    whileHover={{ y: -6, scale: 1.03 }}
    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    className={`
      rounded-2xl p-4 transition-all
      backdrop-blur-2xl border
      bg-white/70 border-gray-200
      shadow-lg

      dark:bg-gray-900/80 dark:border-gray-700
      dark:shadow-[0_20px_50px_rgba(0,0,0,0.7)]
      ${className}
    `}
  >
    {children}
  </motion.div>
);

/* =======================
   AUTO SWIPE CARD (UNCHANGED)
======================= */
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

  return (
    <motion.a
      href={link}
      whileHover={{ y: -6, scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="w-72 h-[400px] md:w-80 md:h-[420px] flex-shrink-0"
    >
      <GlassCard className="h-full flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <span className="p-2 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-cyan-400">
            {icon}
          </span>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            {title}
          </h2>
        </div>

        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div
                key={current._id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                {renderContent(current)}
              </motion.div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                No content
              </div>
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newsRes, jobsRes, eventsRes] = await Promise.all([
          api.get('/news'),
          api.get('/jobs'),
          api.get('/events'),
        ]);
        setNews(newsRes.data || []);
        setJobs(jobsRes.data || []);
        setEvents(eventsRes.data || []);
      } catch {
        toast.error('Failed to load home data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const resolveImage = (item) =>
    item.image?.startsWith('http')
      ? item.image
      : item.image
      ? `${process.env.REACT_APP_BASE_URL}${item.image}`
      : null;

  const ImageBlock = ({ src, alt }) => (
    <div className="h-40 rounded-lg overflow-hidden mb-3 bg-gray-200 dark:bg-gray-800">
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover dark:brightness-75"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-400">
          No Image
        </div>
      )}
    </div>
  );

  const renderNewsCard = (n) => (
    <div>
      <ImageBlock src={resolveImage(n)} alt={n.title} />
      <h3 className="text-base font-semibold text-gray-800 dark:text-white line-clamp-2">
        {n.title}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-3">
        {n.content}
      </p>
    </div>
  );

  const renderJobCard = (j) => (
    <div>
      <ImageBlock src={resolveImage(j)} alt={j.title} />
      <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-1">
        {j.title}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
        {j.description}
      </p>
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {j.company} — {j.location || 'Bilaspur'}
      </div>
    </div>
  );

  const renderEventCard = (e) => (
    <div>
      <ImageBlock src={resolveImage(e)} alt={e.title} />
      <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-1">
        {e.title}
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
        {e.date ? new Date(e.date).toLocaleDateString() : ''}
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
        {e.description}
      </p>
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {e.location || 'Bilaspur'}
      </div>
    </div>
  );

  return (
    <div
      className="
        min-h-screen transition-colors
        bg-gradient-to-br from-indigo-50 via-cyan-50 to-emerald-50
        dark:from-gray-900 dark:via-gray-950 dark:to-black
      "
    >
      {/* NAVBAR SAFE OFFSET */}
      <div className="container mx-auto px-4 pt-24 pb-10 space-y-10">

        {/* FLASH CARDS */}
        <section className="flex flex-col md:flex-row gap-6 justify-center">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-72 h-[400px] rounded-2xl animate-pulse
                bg-gray-300 dark:bg-gray-800"
              />
            ))
          ) : (
            <>
              <AutoSwipeCard
                title="Trending News"
                icon={<FiSearch />}
                link="/news"
                items={news}
                renderContent={renderNewsCard}
              />
              <AutoSwipeCard
                title="Latest Jobs"
                icon={<FiUsers />}
                link="/jobs"
                items={jobs}
                renderContent={renderJobCard}
              />
              <AutoSwipeCard
                title="Upcoming Events"
                icon={<FiMap />}
                link="/events"
                items={events}
                renderContent={renderEventCard}
              />
            </>
          )}
        </section>

        {/* EXPLORE BILASPUR (PRESERVED) */}
        <section>
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Explore Bilaspur
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: '/tourism', label: 'Tourism', icon: <FiMap /> },
              { href: '/community', label: 'Community', icon: <FiUsers /> },
              { href: '/jobs', label: 'Jobs', icon: <FiSearch /> },
              { href: '/news', label: 'News', icon: <FiChevronRight /> },
            ].map((item) => (
              <a key={item.href} href={item.href}>
                <GlassCard className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-indigo-500/20 text-indigo-600 dark:text-cyan-400">
                    {item.icon}
                  </div>
                  <div className="font-semibold text-gray-800 dark:text-white">
                    {item.label}
                  </div>
                </GlassCard>
              </a>
            ))}
          </div>
        </section>

        {/* CTA (PRESERVED) */}
        <section>
          <GlassCard className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-2xl font-bold text-gray-800 dark:text-white">
                Be part of the story
              </h4>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                Share news, post jobs, and host events.
              </p>
            </div>
            <div className="flex gap-3">
              <a
                href="/community"
                className="px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
              >
                Post Now
              </a>
              <a
                href="/register"
                className="px-5 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-white"
              >
                Join Community
              </a>
            </div>
          </GlassCard>
        </section>

      </div>
    </div>
  );
};

export default Home;
