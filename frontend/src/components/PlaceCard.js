const PlaceCard = ({ place }) => {
  const getImageUrl = (img) => img?.startsWith('http') ? img : `${process.env.REACT_APP_BASE_URL}${img}`;
  
  return (
    <div className="bg-white p-4 rounded shadow-md">
      <h3 className="text-xl font-bold">{place.name}</h3>
      <p>{place.description}</p>
      {place.images.map((img, idx) => <img key={idx} src={getImageUrl(img)} alt="Place" className="w-full h-48 object-cover" />)}
    </div>
  );
};

export default PlaceCard;