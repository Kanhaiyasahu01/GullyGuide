const NewsCard = ({ news }) => {
  const imageUrl = news.image?.startsWith('http') 
    ? news.image 
    : `${process.env.REACT_APP_BASE_URL}${news.image}`;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft hover:shadow-elevated transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
      {news.image && (
        <img
          src={imageUrl}
          alt={news.title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-5">
        <h3 className="text-xl font-semibold text-primary-600 dark:text-primary-300 mb-2 line-clamp-2">
          {news.title}
        </h3>
        <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">
          {news.content}
        </p>
        <button className="mt-3 text-primary-500 dark:text-primary-300 font-medium hover:underline">
          Read More →
        </button>
      </div>
    </div>
  );
};

export default NewsCard;
