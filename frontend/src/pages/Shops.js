import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import ShopCard from '../components/ShopCard';
import MapComponent from '../components/MapComponent';
import toast from 'react-hot-toast';
import { FiSearch, FiMapPin } from 'react-icons/fi';

const Shops = () => {
  const [shops, setShops] = useState([]);
  const [filteredShops, setFilteredShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [selectedShop, setSelectedShop] = useState(null);
  const [showShopMap, setShowShopMap] = useState(false);
  const [showRegisterShop, setShowRegisterShop] = useState(false);
  const [shopForm, setShopForm] = useState({
    name: '',
    description: '',
    category: '',
    phone: '',
    address: '',
    timing: '',
    images: [],
    lng: '',
    lat: ''
  });
  const [shopSubmitting, setShopSubmitting] = useState(false);
  const [shopLocating, setShopLocating] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  const glassButtonClass = 'transition rounded-lg border border-white/20 bg-white/10 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] text-white hover:bg-white/15';

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(59,130,246,0.22), rgba(7,10,21,0.98) 35%)`,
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
  // Available shop categories
  const categories = [
    'all',
    'grocery',
    'clothing',
    'electronics',
    'pharmacy',
    'restaurant',
    'cafe',
    'petshop',
    'bookstore',
    'other'
  ];

  const handleShopFormChange = (e) => {
    setShopForm({ ...shopForm, [e.target.name]: e.target.value });
  };

  const handleShopFileChange = (e) => {
    setShopForm({ ...shopForm, images: Array.from(e.target.files || []) });
  };

  const handleShopDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }

    setShopLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setShopForm(prev => ({
          ...prev,
          lat: pos.coords.latitude.toString(),
          lng: pos.coords.longitude.toString()
        }));
        toast.success('Location detected!');
        setShopLocating(false);
      },
      () => {
        toast.error('Unable to detect location');
        setShopLocating(false);
      }
    );
  };

  const handleShopSubmit = async (e) => {
    e.preventDefault();

    if (!shopForm.lat || !shopForm.lng) {
      toast.error('Please provide shop coordinates');
      return;
    }

    setShopSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', shopForm.name);
      fd.append('description', shopForm.description);
      fd.append('category', shopForm.category);
      fd.append('phone', shopForm.phone);
      fd.append('address', shopForm.address);
      fd.append('timing', shopForm.timing);
      fd.append('coordinates', JSON.stringify([parseFloat(shopForm.lng), parseFloat(shopForm.lat)]));
      shopForm.images.forEach((file) => fd.append('images', file));

      const token = localStorage.getItem('token');
      await api.post('/shops/add', fd, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Shop registered successfully!');
      setShowRegisterShop(false);
      setShopForm({
        name: '',
        description: '',
        category: '',
        phone: '',
        address: '',
        timing: '',
        images: [],
        lng: '',
        lat: ''
      });
      await fetchShops();
    } catch (err) {
      console.error('Shop registration error:', err);
      toast.error(err?.response?.data?.error || err?.response?.data?.details || 'Failed to register shop');
    } finally {
      setShopSubmitting(false);
    }
  };

  const fetchShops = async () => {
    try {
      setLoading(true);
      const response = await api.get('/shops');
      const shopsWithCoordinates = response.data.map(shop => ({
        ...shop,
        coordinates: shop.location?.coordinates || shop.coordinates
      }));
      setShops(shopsWithCoordinates);
      setFilteredShops(shopsWithCoordinates);
    } catch (error) {
      toast.error('Failed to load shops');
      console.error('Error fetching shops:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  // Get user's location for nearby shops
  useEffect(() => {
    if (nearbyOnly && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          fetchNearbyShops(latitude, longitude);
        },
        (error) => {
          toast.error('Unable to get your location');
          setNearbyOnly(false);
        }
      );
    }
  }, [nearbyOnly]);

  // Fetch nearby shops
  const fetchNearbyShops = async (lat, lng) => {
    try {
      const response = await api.get('/shops/near/me', {
        params: {
          lat,
          lng,
          maxDistance: 5000 // 5 km
        }
      });
      // Convert location format to coordinates format for MapComponent compatibility
      const shopsWithCoordinates = response.data.map(shop => ({
        ...shop,
        coordinates: shop.location?.coordinates || shop.coordinates
      }));
      setFilteredShops(shopsWithCoordinates);
    } catch (error) {
      toast.error('Failed to fetch nearby shops');
      console.error('Error fetching nearby shops:', error);
    }
  };

  // Filter shops based on search and category
  useEffect(() => {
    let filtered = shops;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(shop => 
        shop.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(shop =>
        shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shop.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shop.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredShops(filtered);
  }, [selectedCategory, searchTerm, shops]);

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen pt-24 pb-8 px-4 sm:px-6 lg:px-8 relative" style={backgroundStyle}>
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-bold mb-2 text-white">Shops Near You</h1>
        <p className="text-white/80">Discover local shops and businesses in your area</p>
      </div>

      {/* Controls */}
      <div className="max-w-7xl mx-auto mb-8 space-y-4">
        {/* Search and Near Me */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-3 text-white/50" size={20} />
            <input
              type="text"
              placeholder="Search shops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-white/30 bg-white/20 backdrop-blur-md text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>

          {/* Register New Shop Button */}
          <button
            className={`${glassButtonClass} px-4 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 font-medium hover:scale-105 transition-transform`}
            onClick={() => setShowRegisterShop(true)}
          >
            Register New Shop
          </button>

          {/* Nearby Shops Button */}
          <button
            onClick={() => setNearbyOnly(!nearbyOnly)}
            className={`${glassButtonClass} flex items-center gap-2 px-4 py-2 font-medium transition-all ${
              nearbyOnly
                ? 'bg-green-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            <FiMapPin size={18} />
            {nearbyOnly ? 'Showing Nearby' : 'Show Nearby'}
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-white/30 border border-white/50 text-white'
                  : 'bg-white/15 border border-white/25 text-white/80 hover:bg-white/20'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Map View */}
      {shops.length > 0 && (
        <div className="max-w-7xl mx-auto mb-8">
          <MapComponent places={filteredShops} />
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      )}

      {/* Shops Grid */}
      {!loading && (
        <>
          {filteredShops.length > 0 ? (
            <div className="max-w-7xl mx-auto">
              <p className="mb-4 text-gray-600 dark:text-gray-400">
                Found {filteredShops.length} shop{filteredShops.length !== 1 ? 's' : ''}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredShops.map(shop => (
                  <div key={shop._id} onClick={() => setSelectedShop(shop)} className="cursor-pointer">
                    <ShopCard shop={shop} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-gray-600 dark:text-gray-400 text-lg">No shops found</p>
                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
                  Try adjusting your search or filters
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Shop Detail Modal */}
      {selectedShop && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
          <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-8 max-w-2xl w-full my-8">
            {selectedShop.images && selectedShop.images.length > 0 && (
              <img 
                src={selectedShop.images[0]?.startsWith('http') ? selectedShop.images[0] : `${process.env.REACT_APP_BASE_URL}${selectedShop.images[0]}`} 
                alt={selectedShop.name} 
                className="w-full h-48 object-cover rounded-lg mb-4" 
              />
            )}
            <h2 className="text-2xl font-bold text-white mb-4">{selectedShop.name}</h2>
            
            <div className="space-y-3 text-white/90 mb-6">
              <p><span className="font-semibold text-white">Category:</span> {selectedShop.category}</p>
              <p><span className="font-semibold text-white">Address:</span> {selectedShop.address}</p>
              <p><span className="font-semibold text-white">Phone:</span> 
                <a href={`tel:${selectedShop.phone}`} className="text-teal-300 hover:text-teal-200 ml-2">
                  {selectedShop.phone}
                </a>
              </p>
              <p><span className="font-semibold text-white">Hours:</span> {selectedShop.timing}</p>
              <p><span className="font-semibold text-white">Description:</span> {selectedShop.description}</p>
            </div>

            {/* Show Map if coordinates exist */}
            {showShopMap && selectedShop.location?.coordinates && (
              <div className="mb-6">
                <MapComponent places={[{ name: selectedShop.name, coordinates: selectedShop.location.coordinates, description: selectedShop.address }]} />
              </div>
            )}

            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => setSelectedShop(null)}
                className="flex-1 bg-white/20 border border-white/30 text-white py-2 rounded-lg hover:bg-white/30 transition"
              >
                Close
              </button>
              {selectedShop.location?.coordinates && (
                <button
                  onClick={() => setShowShopMap(!showShopMap)}
                  className="flex-1 bg-teal-500 hover:bg-teal-600 text-white py-2 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <FiMapPin size={16} />
                  {showShopMap ? 'Hide' : 'View'} on Map
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showRegisterShop && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
          <div className="max-w-xl w-full bg-white/12 border border-white/25 backdrop-blur-xl rounded-3xl p-8 relative">
            <button
              type="button"
              onClick={() => setShowRegisterShop(false)}
              className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center transition"
              aria-label="Close shop registration"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold text-center text-white mb-6">Register New Shop</h2>
            <form className="space-y-6" onSubmit={handleShopSubmit}>
              <div className="space-y-4">
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Shop Name"
                  value={shopForm.name}
                  onChange={handleShopFormChange}
                  className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
                <textarea
                  name="description"
                  required
                  placeholder="Description"
                  value={shopForm.description}
                  onChange={handleShopFormChange}
                  className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
                <input
                  name="category"
                  type="text"
                  required
                  placeholder="Category"
                  value={shopForm.category}
                  onChange={handleShopFormChange}
                  className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
                <input
                  name="phone"
                  type="text"
                  required
                  placeholder="Phone"
                  value={shopForm.phone}
                  onChange={handleShopFormChange}
                  className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
                <input
                  name="address"
                  type="text"
                  required
                  placeholder="Address"
                  value={shopForm.address}
                  onChange={handleShopFormChange}
                  className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />
                <input
                  name="timing"
                  type="text"
                  required
                  placeholder="Timing (e.g. 9AM - 9PM)"
                  value={shopForm.timing}
                  onChange={handleShopFormChange}
                  className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                />

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleShopDetectLocation}
                    disabled={shopLocating}
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white rounded-lg hover:scale-105 transition-transform"
                  >
                    <FiMapPin />
                    {shopLocating ? 'Detecting...' : 'Use My Current Location'}
                  </button>
                  <div className="flex gap-2">
                    <input
                      name="lat"
                      type="number"
                      step="any"
                      required
                      placeholder="Latitude"
                      value={shopForm.lat}
                      onChange={handleShopFormChange}
                      className="w-1/2 px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                    />
                    <input
                      name="lng"
                      type="number"
                      step="any"
                      required
                      placeholder="Longitude"
                      value={shopForm.lng}
                      onChange={handleShopFormChange}
                      className="w-1/2 px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/60"
                    />
                  </div>
                </div>

                <input
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleShopFileChange}
                  className="w-full text-white"
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowRegisterShop(false)}
                  className="flex-1 py-2 px-4 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={shopSubmitting}
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
                >
                  {shopSubmitting ? 'Registering...' : 'Register Shop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shops;

