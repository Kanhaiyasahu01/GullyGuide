const JobCard = ({ job }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft hover:shadow-elevated transition-all duration-300 transform hover:-translate-y-1 p-5">
      <h3 className="text-lg font-semibold text-primary-600 dark:text-primary-300 mb-1 line-clamp-1">
        {job.title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{job.company}</p>
      <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3 mb-3">
        {job.description}
      </p>
      <div className="flex justify-between items-center text-sm">
        <span className="text-accent-500 font-medium">{job.salary ? `₹${job.salary}` : 'Negotiable'}</span>
        <button className="text-primary-500 dark:text-primary-300 font-medium hover:underline">
          View Details →
        </button>
      </div>
    </div>
  );
};

export default JobCard;
