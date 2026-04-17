import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Vote = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contributor, setContributor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [voted, setVoted] = useState(false);
  const [notFound, setNotFound] = useState(false);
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

  useEffect(() => {
    api.get(`/contributor/profile/${id}`)
      .then(res => setContributor(res.data))
      .catch(() => setNotFound(true));
  }, [id]);

  useEffect(() => {
    const fetchVoteStatus = async () => {
      try {
        const res = await api.get(`/contributor/vote-status/${id}`);
        setVoted(res.data.voted);
      } catch (err) {
        if (err.response?.status !== 401) {
          console.error('Unable to confirm vote status', err);
        }
      }
    };
    fetchVoteStatus();
  }, [id]);

  const handleVote = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/contributor/vote/${id}`);
      const alreadyVoted = res.data.alreadyVoted === true;
      setContributor(prev => prev ? ({ ...prev, votes: prev.votes + (alreadyVoted ? 0 : 1) }) : prev);
      setVoted(true);
      toast.success(alreadyVoted ? 'Your vote was already recorded.' : 'Your vote has been recorded! 🎉');
    } catch (err) {
      if (err.response?.status === 409) {
        setVoted(true);
        toast.error('You have already voted for this contributor.');
      } else if (err.response?.status === 404) {
        toast.error('Contributor not found.');
      } else {
        toast.error('Something went wrong. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderFallback = (message, actionText, actionFn) => (
    <div onMouseMove={handleMouseMove} className="min-h-screen flex items-center justify-center relative overflow-hidden" style={backgroundStyle}>
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="z-10 rounded-[2rem] border border-white/10 bg-white/10 backdrop-blur-3xl px-10 py-12 text-center shadow-[0_30px_90px_rgba(0,0,0,0.25)] max-w-md">
        <p className="text-6xl mb-4">😕</p>
        <h2 className="text-3xl font-bold text-white">{message}</h2>
        <button
          onClick={actionFn}
          className="mt-8 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 px-6 py-3 text-white font-semibold"
        >
          {actionText}
        </button>
      </div>
    </div>
  );

  if (notFound) return renderFallback('Contributor not found', 'Back to contributors', () => navigate('/contributors'));

  if (!contributor) return (
    <div onMouseMove={handleMouseMove} className="min-h-screen flex items-center justify-center relative overflow-hidden" style={backgroundStyle}>
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="z-10 w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen relative overflow-hidden text-white" style={backgroundStyle}>
      <div className="absolute top-16 left-10 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="container mx-auto px-4 py-24 relative">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-3xl shadow-[0_30px_90px_rgba(0,0,0,0.28)] overflow-hidden"
          >
            <div className="relative px-10 py-12 text-center" style={{ background: 'radial-gradient(circle at top, rgba(56,189,248,0.16), transparent 60%)' }}>
              <div className="mx-auto mb-6 h-28 w-28 rounded-full border-4 border-white/20 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-5xl font-black text-white shadow-xl">
                {contributor.name?.charAt(0).toUpperCase()}
              </div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-200/80 mb-3">Verified Contributor</p>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Vote for {contributor.name}</h1>
              <p className="mx-auto max-w-2xl text-white/70 leading-7">
                Help this contributor grow by casting your vote. One vote can make a big difference for local creators.
              </p>
            </div>

            <div className="px-10 pb-12 pt-8">
              <div className="grid gap-6 lg:grid-cols-[1fr_260px] items-start">
                <div className="space-y-6">
                  <div className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-400 mb-3">Current score</p>
                    <div className="flex items-end gap-3">
                      <span className="text-6xl font-extrabold text-amber-400">{contributor.votes}</span>
                      <span className="text-sm text-white/65">votes</span>
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
                    <h2 className="text-xl font-semibold text-white mb-3">About the contributor</h2>
                    <p className="text-white/70 leading-7">
                      {contributor.bio || 'No bio is available for this contributor yet.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {voted ? (
                    <div className="rounded-[1.75rem] border border-emerald-400/20 bg-emerald-500/10 p-6 text-white">
                      <p className="text-2xl font-bold">✓ Vote recorded</p>
                      <p className="mt-2 text-white/70">Thank you for supporting local creators.</p>
                    </div>
                  ) : (
                    <button
                      onClick={handleVote}
                      disabled={loading}
                      className="w-full rounded-[1.5rem] bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 py-4 text-lg font-semibold text-slate-950 shadow-xl shadow-orange-500/20 transition hover:scale-[1.01] disabled:opacity-60"
                    >
                      {loading ? 'Submitting...' : `Vote for ${contributor.name}`}
                    </button>
                  )}

                  <button
                    onClick={() => navigate('/contributors')}
                    className="w-full rounded-[1.5rem] border border-white/15 bg-white/10 py-4 text-white font-semibold hover:bg-white/15 transition"
                  >
                    Back to contributors
                  </button>

                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    You can only vote once per contributor.
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Vote;
