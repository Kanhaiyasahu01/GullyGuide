import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import PlaceCard from '../components/PlaceCard';
import MapComponent from '../components/MapComponent';
import PlaceForm from '../components/PlaceForm';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { FiPlus, FiMapPin, FiEdit, FiTrash2, FiCheck, FiX, FiLoader, FiChevronDown, FiArrowRight } from 'react-icons/fi';
import { sortPostsByContributorVotes, fetchContributorVotes } from '../utils/sortPostsByContributorVotes';

/**
 * 🗺️ Enhanced Tourism Module
 * ✓ Interactive Google Maps with click-to-place
 * ✓ Google Places Autocomplete search
 * ✓ Contributor features (add places)
 * ✓ Admin features (approve/reject/delete)
 * ✓ Real-time location display
 * ✓ Approval workflow
 */

const Tourism = () => {
  const { user } = useAuth();
  const [places, setPlaces] = useState([]);
  const [pendingPlaces, setPendingPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [showPlaceForm, setShowPlaceForm] = useState(false);
  const [showPendingPlaces, setShowPendingPlaces] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mapClickLocation, setMapClickLocation] = useState(null);
  const [editingPlace, setEditingPlace] = useState(null);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [feedbackText, setFeedbackText] = useState('');
  const [suggestionText, setSuggestionText] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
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

  // Roles
  const isContributor = user?.role === 'verified_contributor' || user?.role === 'admin' || user?.role === 'normal';
  const isAdmin = user?.role === 'admin';

  // 📥 Fetch approved places
  useEffect(() => {
    fetchPlaces();
  }, []);

  // 📥 Fetch pending places (admin only)
  useEffect(() => {
    if (isAdmin) {
      fetchPendingPlaces();
    }
  }, [isAdmin]);

  const fetchPlaces = async () => {
    try {
      setLoading(true);
      const [placesRes, votesMap] = await Promise.all([
        api.get('/places'),
        fetchContributorVotes(api)
      ]);
      
      // Sort by contributor votes (descending) and then by creation date (most recent first)
      const sortedPlaces = sortPostsByContributorVotes(
        placesRes.data || [],
        votesMap,
        'createdBy',
        'createdAt'
      );
      setPlaces(sortedPlaces);
    } catch (error) {
      console.error('Error fetching places:', error);
      toast.error('Failed to load places');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingPlaces = async () => {
    try {
      const response = await api.get('/places/admin/pending');
      setPendingPlaces(response.data);
    } catch (error) {
      console.error('Error fetching pending places:', error);
      // Don't show toast for this as it's not critical
    }
  };

  const calculateDistanceInKm = (lat1, lon1, lat2, lon2) => {
    const toRad = (value) => value * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return 6371 * c;
  };

  const filterPlacesNearMe = (placesArray, lat, lng, maxDistance = 5) => {
    if (!placesArray || placesArray.length === 0) return [];
    return placesArray.filter(place => {
      if (!place.coordinates || !Array.isArray(place.coordinates) || place.coordinates.length < 2) return false;
      const placeLat = Number(place.coordinates[1]);
      const placeLng = Number(place.coordinates[0]);
      const distance = calculateDistanceInKm(lat, lng, placeLat, placeLng);
      return distance <= maxDistance;
    });
  };

  const requestNearbyPlaces = () => {
    if (!('geolocation' in navigator)) {
      toast.error('Geolocation not supported by your browser');
      setNearbyOnly(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearby = filterPlacesNearMe(places, latitude, longitude);
        setUserLocation({ lat: latitude, lng: longitude });
        setNearbyPlaces(nearby);
        setNearbyOnly(true);
        if (nearby.length === 0) {
          toast('No nearby places found within 5 km');
        }
      },
      (error) => {
        console.error('Unable to get location for nearby places:', error);
        toast.error('Unable to get your location');
        setNearbyOnly(false);
      }
    );
  };

  const getImageUrl = (img) => img?.startsWith('http') ? img : `${process.env.REACT_APP_BASE_URL || ''}${img}`;

  const toggleNearbyPlaces = () => {
    if (nearbyOnly) {
      setNearbyOnly(false);
      setNearbyPlaces([]);
      return;
    }
    requestNearbyPlaces();
  };

  // ➕ Handle map click to set location
  const handleMapClick = (coords) => {
    if (!isContributor) {
      toast.error('Only contributors and admins can add places');
      return;
    }
    
    setMapClickLocation(coords);
  };

  // 🔍 Handle place search from autocomplete
  const handlePlaceSearch = (searchResult) => {
    if (!searchResult || !searchResult.lat || !searchResult.lng) {
      toast.error('Please select a valid location from the search suggestions');
      return;
    }

    setMapClickLocation({
      lat: searchResult.lat,
      lng: searchResult.lng
    });

    // Optionally auto-fill name when contributors search for a place
    if (isContributor && !editingPlace) {
      setEditingPlace(prev => ({
        ...prev,
        name: searchResult.name
      }));
    }
  };

  // ➕ Submit new place or update existing
  const handlePlaceSubmit = async (formData, isEditing) => {
    try {
      setSubmitting(true);

      if (isEditing && editingPlace?._id) {
        // Update place
        const response = await api.put(`/places/${editingPlace._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Place updated successfully!');
        setEditingPlace(null);
        setMapClickLocation(null);
        fetchPlaces();
      } else {
        // Add new place
        const response = await api.post('/places', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const newPlace = response.data;
        toast.success(
          isAdmin 
            ? '✅ Place added and approved!' 
            : '⏳ Place submitted for admin approval. Thank you for contributing!'
        );
        setMapClickLocation(null);
        setPlaces(prev => [newPlace, ...prev]);
        if (nearbyOnly && userLocation) {
          const nearby = filterPlacesNearMe([newPlace], userLocation.lat, userLocation.lng);
          if (nearby.length > 0) {
            setNearbyPlaces(prev => [newPlace, ...prev]);
          }
        }
        if (isAdmin) fetchPendingPlaces();
      }

      setShowPlaceForm(false);
    } catch (error) {
      console.error('Error submitting place:', error);
      toast.error(error.response?.data?.error || 'Failed to submit place');
    } finally {
      setSubmitting(false);
    }
  };

  const submitPlaceFeedback = async (placeId, type, message) => {
    if (!user) {
      toast.error('Please log in to share feedback or suggestions');
      return;
    }
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    try {
      setFeedbackSubmitting(true);
      const response = await api.post(`/places/${placeId}/feedback`, { type, message });
      const updatedPlace = response.data;
      setSelectedPlace(updatedPlace);
      setPlaces(prev => prev.map(p => p._id === updatedPlace._id ? updatedPlace : p));
      if (nearbyOnly && userLocation) {
        const nearby = filterPlacesNearMe([updatedPlace], userLocation.lat, userLocation.lng);
        if (nearby.length > 0) {
          setNearbyPlaces(prev => prev.map(p => p._id === updatedPlace._id ? updatedPlace : p));
        }
      }
      if (type === 'comment') {
        setFeedbackText('');
      } else {
        setSuggestionText('');
      }
      toast.success('Thanks for your feedback!');
    } catch (err) {
      console.error('Feedback error:', err);
      toast.error(err.response?.data?.error || 'Failed to submit feedback');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  // 🗑️ Delete place
  const handleDeletePlace = async (id) => {
    if (!window.confirm('Are you sure you want to delete this place?')) return;

    try {
      await api.delete(`/places/${id}`);
      toast.success('Place deleted successfully');
      fetchPlaces();
      if (isAdmin) fetchPendingPlaces();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete place');
    }
  };

  // ✅ Approve place (admin)
  const handleApprovePlace = async (id) => {
    try {
      await api.patch(`/places/${id}/approve`);
      toast.success('✅ Place approved!');
      fetchPlaces();
      fetchPendingPlaces();
    } catch (error) {
      toast.error('Failed to approve place');
    }
  };

  // ❌ Reject place (admin)
  const handleRejectPlace = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      await api.patch(`/places/${id}/reject`, { rejectionReason: reason });
      toast.success('❌ Place rejected');
      fetchPendingPlaces();
    } catch (error) {
      toast.error('Failed to reject place');
    }
  };

  // 📍 Handle card click to select place
  const handlePlaceCardClick = (place) => {
    setSelectedPlace(place);
  };

  const getDirectionsUrl = (place) => {
    if (!place?.coordinates || place.coordinates.length < 2) return '#';
    const destination = `${place.coordinates[1]},${place.coordinates[0]}`;
    const origin = userLocation ? `${userLocation.lat},${userLocation.lng}` : '';
    const params = new URLSearchParams({
      api: '1',
      destination,
      ...(origin ? { origin } : {}),
    });
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  };

  // Open edit form
  const handleEditPlace = (place) => {
    if (!place.coordinates || place.coordinates.length < 2) {
      toast.error('Invalid place coordinates');
      return;
    }
    setEditingPlace(place);
    setMapClickLocation({
      lat: place.coordinates[1],
      lng: place.coordinates[0]
    });
    setShowPlaceForm(true);
  };

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen pt-24 pb-8 px-4 sm:px-6 lg:px-8" style={backgroundStyle}>
      
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">🗺️ Tourism & Local Guide</h1>
            <p className="text-white/80">Discover amazing places and contribute to the community</p>
          </div>
          
          <div className="flex flex-wrap gap-3 items-center">
            <button
              onClick={toggleNearbyPlaces}
              className={`${glassButtonClass} flex items-center gap-2 px-4 py-2 ${nearbyOnly ? 'bg-green-600' : 'bg-green-500 hover:bg-green-600'}`}
            >
              <FiMapPin size={20} />
              {nearbyOnly ? 'Showing Nearby' : 'Show Nearby'}
            </button>
            {isContributor && (
              <button
                onClick={() => {
                  setEditingPlace(null);
                  setMapClickLocation(null);
                  setShowPlaceForm(true);
                }}
                className={`${glassButtonClass} flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 transition font-medium`}
              >
                <FiPlus size={20} />
                Add Place
              </button>
            )}
          </div>
        </div>

        {/* Interactive Map Section */}
        <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <FiMapPin size={24} />
            Explore on Map
            {isContributor && (
              <span className="text-sm font-normal text-white/70 ml-auto">
                💡 Click on map to place a marker
              </span>
            )}
          </h2>

          <MapComponent
            places={nearbyOnly ? nearbyPlaces : places}
            onMarkerClick={handlePlaceCardClick}
            onMapClick={isContributor ? handleMapClick : null}
            onPlaceSearch={handlePlaceSearch}
            editable={isContributor}
            showAddPlaceCursor={showPlaceForm}
            selectedMarker={mapClickLocation}
          />

          {/* Location Info from Map Click */}
          {mapClickLocation && (
            <div className="mt-4 p-4 rounded-lg bg-teal-500/20 border border-teal-500/50 text-teal-200 text-sm">
              📍 <strong>Selected Location:</strong> Lat: {mapClickLocation.lat.toFixed(4)}, Lng: {mapClickLocation.lng.toFixed(4)}
              {isContributor && (
                <button
                  onClick={() => setShowPlaceForm(true)}
                  className={`${glassButtonClass} ml-4 px-3 py-1 bg-teal-500 text-white rounded hover:bg-teal-600 transition text-xs font-medium`}
                >
                  Use This Location →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Form Modal */}
        {showPlaceForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
            <PlaceForm
              onSubmit={handlePlaceSubmit}
              onClose={() => {
                setShowPlaceForm(false);
                setEditingPlace(null);
                setMapClickLocation(null);
              }}
              initialData={editingPlace ? {
                ...editingPlace,
                latitude: editingPlace.coordinates ? editingPlace.coordinates[1] : '',
                longitude: editingPlace.coordinates ? editingPlace.coordinates[0] : '',
                images: editingPlace.images || []
              } : mapClickLocation ? {
                name: '',
                description: '',
                category: '',
                latitude: mapClickLocation.lat || '',
                longitude: mapClickLocation.lng || '',
                images: []
              } : null}
              isEditing={!!editingPlace}
              loading={submitting}
            />
          </div>
        )}

        {/* Admin Pending Places Section */}
        {isAdmin && (
          <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-6">
            <button
              onClick={() => setShowPendingPlaces(!showPendingPlaces)}
              className="w-full flex items-center justify-between mb-4 p-4 rounded-lg hover:bg-white/10 transition"
            >
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                ⏳ Pending Places ({pendingPlaces.length})
              </h2>
              <FiChevronDown size={24} className={`text-white transition ${showPendingPlaces ? 'rotate-180' : ''}`} />
            </button>

            {showPendingPlaces && (
              <div className="space-y-3">
                {pendingPlaces.length > 0 ? (
                  pendingPlaces.map(place => (
                    <div key={place._id} className="p-4 rounded-lg bg-white/5 border border-white/20 hover:border-white/30 transition">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">{place.name}</h3>
                          <p className="text-sm text-white/70 mb-2">{place.description}</p>
                          <p className="text-xs text-white/60">
                            📍 By: {place.createdBy?.name || 'Unknown'} | 
                            Category: {place.category}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprovePlace(place._id)}
                            className="p-2 rounded-lg bg-green-500/30 hover:bg-green-500/50 text-green-300 transition flex items-center gap-1"
                            title="Approve"
                          >
                            <FiCheck size={18} />
                          </button>
                          <button
                            onClick={() => handleRejectPlace(place._id)}
                            className="p-2 rounded-lg bg-red-500/30 hover:bg-red-500/50 text-red-300 transition flex items-center gap-1"
                            title="Reject"
                          >
                            <FiX size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-white/60 py-8">No pending places to review</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Places Grid */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">🌟 Featured Places</h2>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <FiLoader className="animate-spin text-white text-4xl mx-auto mb-4" />
                <p className="text-white/70">Loading places...</p>
              </div>
            </div>
          ) : (nearbyOnly ? nearbyPlaces : places).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(nearbyOnly ? nearbyPlaces : places).map(place => (
                <div key={place._id} className="relative group">
                  <div onClick={() => handlePlaceCardClick(place)} className="cursor-pointer">
                    <PlaceCard place={place} />
                  </div>

                  {/* Edit/Delete buttons for creator or admin */}
                  {(place.createdBy?._id === user?._id || isAdmin) && (
                    <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={() => handleEditPlace(place)}
                        className="p-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeletePlace(place._id)}
                        className="p-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition"
                        title="Delete"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-white/70 text-lg mb-4">No places found yet</p>
                {isContributor && (
                  <button
                    onClick={() => {
                      setEditingPlace(null);
                      setMapClickLocation(null);
                      setShowPlaceForm(true);
                    }}
                    className={`${glassButtonClass} px-4 py-2 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 hover:scale-105 transition font-medium`}
                  >
                    Be the first to add a place!
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Place Detail Modal */}
        {selectedPlace && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-auto">
            <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-8 max-w-2xl w-full my-8">
              {selectedPlace.images && selectedPlace.images.length > 0 && (
                <img 
                  src={getImageUrl(selectedPlace.images[0])} 
                  alt={selectedPlace.name} 
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
              )}

              <h2 className="text-3xl font-bold text-white mb-4">{selectedPlace.name}</h2>

              <div className="space-y-3 text-white/90 mb-6">
                <p><span className="font-semibold text-white">📍 Category:</span> {selectedPlace.category}</p>
                <p><span className="font-semibold text-white">📝 Description:</span> {selectedPlace.description}</p>
                <p><span className="font-semibold text-white">🧭 Coordinates:</span> 
                  {Array.isArray(selectedPlace.coordinates) 
                    ? ` ${selectedPlace.coordinates[1].toFixed(4)}, ${selectedPlace.coordinates[0].toFixed(4)}`
                    : 'N/A'
                  }
                </p>
                <p><span className="font-semibold text-white">👤 Added by:</span> {selectedPlace.createdBy?.name || 'Unknown'}</p>
                {selectedPlace.status && (
                  <p><span className="font-semibold text-white">✅ Status:</span> 
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                      selectedPlace.status === 'approved' ? 'bg-green-500/30 text-green-300' :
                      selectedPlace.status === 'pending' ? 'bg-yellow-500/30 text-yellow-300' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {selectedPlace.status.toUpperCase()}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
                  <h3 className="text-lg font-semibold text-white mb-3">Community Feedback</h3>
                  {(selectedPlace.feedback || []).filter(item => item.type === 'comment').length > 0 ? (
                    <div className="space-y-3 mb-4">
                      {(selectedPlace.feedback || []).filter(item => item.type === 'comment').map((item, idx) => (
                        <div key={idx} className="rounded-2xl bg-white/5 p-4 border border-white/10">
                          <p className="text-sm font-semibold text-white">{item.name || 'Anonymous'}</p>
                          <p className="mt-1 text-sm text-white/70 whitespace-pre-wrap">{item.message}</p>
                          <p className="mt-2 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-white/60 mb-4">No feedback yet. Share your thoughts!</p>
                  )}
                  <textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    rows={4}
                    placeholder="Write your feedback..."
                    className="w-full rounded-2xl border border-white/10 bg-white/10 p-4 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                  <button
                    type="button"
                    disabled={feedbackSubmitting}
                    onClick={() => submitPlaceFeedback(selectedPlace._id, 'comment', feedbackText)}
                    className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 py-3 text-white font-semibold hover:brightness-110 transition disabled:opacity-50"
                  >
                    {feedbackSubmitting ? 'Submitting...' : 'Add Feedback'}
                  </button>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
                  <h3 className="text-lg font-semibold text-white mb-3">Suggestions</h3>
                  {(selectedPlace.feedback || []).filter(item => item.type === 'suggestion').length > 0 ? (
                    <div className="space-y-3 mb-4">
                      {(selectedPlace.feedback || []).filter(item => item.type === 'suggestion').map((item, idx) => (
                        <div key={idx} className="rounded-2xl bg-white/5 p-4 border border-white/10">
                          <p className="text-sm font-semibold text-white">{item.name || 'Anonymous'}</p>
                          <p className="mt-1 text-sm text-white/70 whitespace-pre-wrap">{item.message}</p>
                          <p className="mt-2 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-white/60 mb-4">No suggestions yet. Help us improve this place!</p>
                  )}
                  <textarea
                    value={suggestionText}
                    onChange={(e) => setSuggestionText(e.target.value)}
                    rows={4}
                    placeholder="Share a suggestion..."
                    className="w-full rounded-2xl border border-white/10 bg-white/10 p-4 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                  <button
                    type="button"
                    disabled={feedbackSubmitting}
                    onClick={() => submitPlaceFeedback(selectedPlace._id, 'suggestion', suggestionText)}
                    className="mt-4 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-white font-semibold hover:brightness-110 transition disabled:opacity-50"
                  >
                    {feedbackSubmitting ? 'Submitting...' : 'Add Suggestion'}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <a
                  href={getDirectionsUrl(selectedPlace)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={`${glassButtonClass} flex-1 bg-emerald-500 hover:bg-emerald-600 py-2 transition font-medium flex items-center justify-center gap-2`}
                >
                  <FiArrowRight size={18} />
                  Get Directions
                </a>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className={`${glassButtonClass} flex-1 py-2 hover:bg-white/20 transition font-medium`}
                >
                  Close
                </button>
                {(selectedPlace.createdBy?._id === user?._id || isAdmin) && (
                  <>
                    <button
                      onClick={() => {
                        handleEditPlace(selectedPlace);
                        setSelectedPlace(null);
                      }}
                      className={`${glassButtonClass} flex-1 bg-blue-500 hover:bg-blue-600 py-2 transition font-medium flex items-center justify-center gap-2`}
                    >
                      <FiEdit size={18} />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        handleDeletePlace(selectedPlace._id);
                        setSelectedPlace(null);
                      }}
                      className={`${glassButtonClass} flex-1 bg-red-500 hover:bg-red-600 py-2 transition font-medium flex items-center justify-center gap-2`}
                    >
                      <FiTrash2 size={18} />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tourism;

