
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCamera, FiDownload } from 'react-icons/fi';
import { QRCodeCanvas } from 'qrcode.react';
import { FaMedal } from 'react-icons/fa';

const Contributors = () => {
  const [contributors, setContributors] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedQR, setSelectedQR] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const navigate = useNavigate();

  const glassButtonClass = 'transition rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.18)] text-white hover:bg-white/15';

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(15,23,42,0.45), rgba(7,10,21,0.98) 40%)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  }), [cursorPos]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - top) / height) * 100));
    setCursorPos({ x, y });
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById(`qrCode-${selectedQR.id}`);
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedQR.name}-vote-qr.png`;
    link.click();
  };

  useEffect(() => {
    api.get('/contributor/all')
      .then(res => {
        setContributors(res.data);
        setError(null);
      })
      .catch(err => {
        console.error('Error fetching contributors:', err);
        setError(err.message);
        toast.error('Failed to load contributors');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative" style={backgroundStyle}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full border-4 border-white border-t-transparent animate-spin" />
          <p className="text-white/80 text-lg">Loading contributors...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center relative" style={backgroundStyle}>
        <div className="text-center px-6 py-10 rounded-[2rem] bg-white/10 border border-white/15 backdrop-blur-xl shadow-2xl">
          <p className="text-6xl mb-4">⚠️</p>
          <h2 className="text-3xl font-bold text-white mb-3">Unable to load contributors</h2>
          <p className="mb-6 text-white/70">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className={`${glassButtonClass} px-6 py-3 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 font-semibold`}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen px-4 pt-24 pb-12 relative overflow-hidden" style={backgroundStyle}>
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute rounded-full bg-sky-500/10 blur-[120px] w-72 h-72 left-[-10%] top-10" />
        <div className="absolute rounded-full bg-slate-200/5 blur-[100px] w-56 h-56 right-8 top-1/4" />
        <div className="absolute rounded-full bg-orange-500/10 blur-[140px] w-96 h-96 left-1/2 bottom-[-10%]" />
      </div>

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm font-semibold text-white/80">
            Featured contributors
          </span>
          <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-white">
            GullyGuide Hall of Fame
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/70 leading-8">
            Discover the local creatives and community champions shaping the guide. Cast your vote, share their QR code, and help them rise.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {contributors.length === 0 ? (
            <div className="rounded-[2rem] p-12 bg-white/10 border border-white/15 backdrop-blur-xl text-center text-white/80">
              No contributors yet. Be the first to contribute!
            </div>
          ) : (
            contributors.map((contributor, idx) => (
              <motion.div
                key={contributor._id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-[2rem] border border-white/15 bg-white/10 backdrop-blur-xl shadow-[0_30px_90px_rgba(0,0,0,0.18)] overflow-hidden"
              >
                <div className="relative overflow-hidden px-6 pt-8 pb-6 text-center" style={{ background: 'radial-gradient(circle at top, rgba(99,102,241,0.16), transparent 65%)' }}>
                  <div className="mx-auto mb-4 h-28 w-28 rounded-full border-4 border-white/20 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-4xl font-extrabold text-white shadow-xl">
                    {contributor.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-950/80 text-xs uppercase tracking-[0.25em] text-slate-200">
                    <FaMedal className="text-amber-400" />
                    Contributor
                  </span>
                </div>

                <div className="px-8 pb-8 pt-5">
                  <h3 className="text-2xl font-bold text-white mb-2">{contributor.name}</h3>
                  <p className="text-sm leading-7 text-white/70 mb-6 min-h-[72px]">
                    {contributor.bio || 'No bio provided yet.'}
                  </p>

                  <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 mb-6">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Votes</p>
                    <p className="mt-3 text-4xl font-extrabold text-amber-400">{contributor.votes}</p>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => navigate(`/vote/${contributor._id}`)}
                      className={`${glassButtonClass} w-full py-3 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 font-semibold flex items-center justify-center gap-2`}
                    >
                      Vote for {contributor.name}
                      <FiArrowRight size={20} />
                    </button>
                    <button
                      onClick={() => setSelectedQR({ name: contributor.name, id: contributor._id, url: `${window.location.origin}/vote/${contributor._id}` })}
                      className={`${glassButtonClass} w-full py-3 bg-white/10 text-white border-white/20 font-semibold flex items-center justify-center gap-2`}
                    >
                      <FiCamera size={18} />
                      View QR Code
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {selectedQR && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(7,10,21,0.9)' }}
          onClick={() => setSelectedQR(null)}
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="w-full max-w-md rounded-[2rem] border border-white/15 bg-white/95 p-8 shadow-[0_40px_100px_rgba(15,23,42,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-3xl font-bold text-slate-950 mb-4">Vote for {selectedQR.name}</h3>
            <p className="text-slate-600 mb-6">Scan or download the QR code to cast your vote instantly.</p>

            <div className="rounded-3xl bg-slate-900 p-6 mb-6 flex justify-center">
              <QRCodeCanvas id={`qrCode-${selectedQR.id}`} value={selectedQR.url} size={220} level="H" includeMargin={true} />
            </div>

            <p className="break-words text-sm text-slate-600 mb-6">{selectedQR.url}</p>

            <div className="grid gap-3">
              <button
                onClick={downloadQRCode}
                className="w-full rounded-2xl bg-slate-950 py-3 text-white font-semibold shadow-lg shadow-slate-950/20 flex items-center justify-center gap-2"
              >
                <FiDownload size={18} />
                Download QR Code
              </button>
              <button
                onClick={() => setSelectedQR(null)}
                className="w-full rounded-2xl bg-orange-500 py-3 text-white font-semibold shadow-lg shadow-orange-500/20"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Contributors;
