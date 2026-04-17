import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiChevronLeft, FiUser, FiClock } from 'react-icons/fi';

const NewsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [newsItem, setNewsItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewsItem = async () => {
      setLoading(true);
      try {
        const res = await api.get('/news');
        const items = res.data || [];
        const item = items.find((n) => n._id === id || n.id === id);
        if (!item) {
          toast.error('News item not found');
        }
        setNewsItem(item || null);
      } catch (error) {
        console.error('Failed to load news detail:', error);
        toast.error('Unable to load news article');
      } finally {
        setLoading(false);
      }
    };

    fetchNewsItem();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white px-4">
        <div className="text-center space-y-3">
          <div className="h-16 w-16 rounded-full border-4 border-white/20 border-t-white animate-spin mx-auto" />
          <p>Loading news...</p>
        </div>
      </div>
    );
  }

  if (!newsItem) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white px-4">
        <p className="text-lg font-semibold mb-4">News article not found.</p>
        <button
          onClick={() => navigate('/news')}
          className="px-5 py-3 rounded-full bg-gradient-to-r from-orange-500 to-yellow-400 text-slate-900 font-semibold"
        >
          Back to News
        </button>
      </div>
    );
  }

  const imageUrl = newsItem.image?.startsWith('http') ? newsItem.image : `${process.env.REACT_APP_BASE_URL || ''}${newsItem.image}`;

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-12">
      <div className="container mx-auto px-4 pt-24">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white mb-6"
        >
          <FiChevronLeft /> Back
        </button>

        <div className="rounded-[32px] bg-white/10 border border-white/20 backdrop-blur-xl overflow-hidden shadow-2xl">
          {imageUrl && (
            <div className="w-full h-72 overflow-hidden bg-slate-900">
              <img src={imageUrl} alt={newsItem.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm text-white/70 uppercase tracking-[0.24em] mb-2">Local News</p>
                <h1 className="text-4xl font-extrabold text-white">{newsItem.title}</h1>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-white/70">
                <span className="inline-flex items-center gap-2 bg-white/10 px-3 py-2 rounded-full">
                  <FiUser /> {newsItem.createdBy?.name || 'Local'}
                </span>
                <span className="inline-flex items-center gap-2 bg-white/10 px-3 py-2 rounded-full">
                  <FiClock /> {newsItem.createdAt ? new Date(newsItem.createdAt).toLocaleDateString() : ''}
                </span>
              </div>
            </div>

            <div className="prose prose-invert max-w-none text-white/90">
              <p>{newsItem.content}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsDetail;
