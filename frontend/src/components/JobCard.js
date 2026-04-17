const getImageUrl = (img) => {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const baseUrl = process.env.REACT_APP_BASE_URL || process.env.REACT_APP_API_URL?.replace(/\/api$/, '') || window.location.origin;
  return `${baseUrl}${img.startsWith('/') ? '' : '/'}${img}`;
};

const JobCard = ({ job, onViewDetails }) => {
  return (
    <div className="rounded-2xl overflow-hidden bg-black/35 border border-white/20 backdrop-blur-xl shadow-xl hover:-translate-y-1 hover:bg-black/45 transition-all duration-300">
      {job.image && (
        <img src={getImageUrl(job.image)} alt={job.title} className="w-full h-40 object-cover" />
      )}
      <div className="p-5">
        <h3 className="text-lg font-semibold text-white mb-1 line-clamp-1">
          {job.title}
        </h3>
        <p className="text-sm text-white/70 mb-2">{job.company}</p>
        <p className="text-white/85 text-sm line-clamp-3 mb-3">
          {job.description}
        </p>
        <div className="flex justify-between items-center text-sm">
          <span className="text-teal-300 font-semibold">{job.salary ? `₹${job.salary}` : 'Negotiable'}</span>
          <button type="button" onClick={onViewDetails} className="text-fuchsia-300 font-medium hover:text-fuchsia-200 transition cursor-pointer">
            View Details →
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
