const ShopCard = ({ shop }) => {
  const getImageUrl = (img) => img?.startsWith('http') ? img : `${process.env.REACT_APP_BASE_URL}${img}`;
  
  return (
    <div className="bg-white/12 border border-white/25 backdrop-blur-xl p-4 rounded-2xl shadow-lg hover:shadow-2xl hover:border-white/50 transition-all duration-300 hover:scale-105 cursor-pointer group">
      {shop.images && shop.images.length > 0 && (
        <img 
          src={getImageUrl(shop.images[0])} 
          alt={shop.name} 
          className="w-full h-48 object-cover rounded-lg mb-3 group-hover:brightness-110 transition-all" 
        />
      )}
      <h3 className="text-lg font-bold text-white mb-2">{shop.name}</h3>
      
      <div className="space-y-2 text-sm text-white/80">
        <p className="line-clamp-2">{shop.description}</p>
        
        {shop.category && (
          <p>
            <span className="font-semibold text-white">Category:</span> 
            <span className="ml-2 bg-teal-500/30 text-teal-200 px-2 py-1 rounded-full text-xs border border-teal-500/50">
              {shop.category}
            </span>
          </p>
        )}
        
        {shop.address && (
          <p className="flex items-start gap-2">
            <span className="font-semibold text-white flex-shrink-0">📍</span> 
            <span className="line-clamp-1">{shop.address}</span>
          </p>
        )}
        
        {shop.phone && (
          <p><span className="font-semibold text-white">📞</span> <a href={`tel:${shop.phone}`} className="text-teal-300 hover:text-teal-200">{shop.phone}</a></p>
        )}
        
        {shop.timing && (
          <p className="flex items-start gap-2">
            <span className="font-semibold text-white flex-shrink-0">🕐</span> 
            <span>{shop.timing}</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default ShopCard;
