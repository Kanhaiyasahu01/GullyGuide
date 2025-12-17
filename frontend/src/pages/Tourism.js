import { useEffect, useState } from 'react';
import api from '../services/api';
import PlaceCard from '../components/PlaceCard';
import MapComponent from '../components/MapComponent';

const Tourism = () => {
  const [places, setPlaces] = useState([]);

  useEffect(() => {
    api.get('/places').then(res => setPlaces(res.data));
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Tourism & Best of Bilaspur</h1>
      <MapComponent places={places} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        {places.map(p => <PlaceCard key={p._id} place={p} />)}
      </div>
    </div>
  );
};

export default Tourism;