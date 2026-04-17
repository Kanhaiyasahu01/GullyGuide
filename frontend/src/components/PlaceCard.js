import { FiMapPin, FiTag } from 'react-icons/fi';

/**
 * PlaceCard Component
 * Displays a tourism place with image, details, and status
 */

const PlaceCard = ({ place }) => {
  const getImageUrl = (img) => img?.startsWith('http') ? img : `${process.env.REACT_APP_BASE_URL}${img}`;

  return (
    <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl shadow-lg hover:shadow-2xl hover:border-white/50 transition-all duration-300 hover:scale-105 overflow-hidden group cursor-pointer h-full flex flex-col">
      {/* Image Section */}
      {place.images && place.images.length > 0 ? (
        <div className="relative h-48 overflow-hidden bg-white/10">
          <img
            src={getImageUrl(place.images[0])}
            alt={place.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
          {place.status && (
            <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold ${
              place.status === 'approved' ? 'bg-green-500/30 text-green-300 border border-green-500/50' :
              place.status === 'pending' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-500/50' :
              'bg-red-500/30 text-red-300 border border-red-500/50'
            }`}>
              {place.status.toUpperCase()}
            </div>
          )}
        </div>
      ) : (
        <div className="h-48 bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
          <FiMapPin className="text-white/40 text-4xl" />
        </div>
      )}

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Title */}
        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
          {place.name || 'Unnamed Place'}
        </h3>

        {/* Description */}
        {place.description && (
          <p className="text-sm text-white/70 mb-3 line-clamp-2 flex-grow">
            {place.description}
          </p>
        )}

        {/* Details */}
        <div className="space-y-2 text-sm text-white/80">
          {/* Category */}
          {place.category && (
            <div className="flex items-center gap-2">
              <FiTag size={14} className="text-teal-300 flex-shrink-0" />
              <span className="bg-teal-500/30 text-teal-200 px-2 py-1 rounded-full text-xs border border-teal-500/50">
                {place.category.replace(/_/g, ' ')}
              </span>
            </div>
          )}

          {/* Location */}
          {place.coordinates && Array.isArray(place.coordinates) && (
            <div className="flex items-center gap-2 text-xs text-white/60 mt-2">
              <FiMapPin size={14} className="text-red-300 flex-shrink-0" />
              <span className="truncate">
                {place.coordinates[1]?.toFixed(4)}, {place.coordinates[0]?.toFixed(4)}
              </span>
            </div>
          )}

          {/* Creator */}
          {place.createdBy?.name && (
            <p className="text-xs text-white/60">
              👤 {place.createdBy.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;
