import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiX, FiMapPin, FiLoader } from 'react-icons/fi';
import MapComponent from './MapComponent';

/**
 * PlaceForm Component
 * ✓ Add/Edit places with location from map click
 * ✓ Interactive map to select location
 * ✓ Upload images
 * ✓ Auto-filled coordinates
 * ✓ Form validation
 */

const PlaceForm = ({ 
  onSubmit, 
  onClose, 
  initialData = null,
  loading = false,
  isEditing = false
}) => {
  // Safely initialize form with proper data handling
  const safeInitialData = initialData ? {
    name: initialData.name || '',
    description: initialData.description || '',
    category: initialData.category || '',
    latitude: initialData.latitude || '',
    longitude: initialData.longitude || '',
    images: initialData.images || []
  } : {
    name: '',
    description: '',
    category: '',
    latitude: '',
    longitude: '',
    images: []
  };

  const [form, setForm] = useState(safeInitialData);
  const [imagePreview, setImagePreview] = useState([]);
  const [submitting, setSubmitting] = useState(loading);
  const [showMapSection, setShowMapSection] = useState(false);
  const [locating, setLocating] = useState(false);

  const categories = [
    'landmark',
    'museum',
    'temple',
    'restaurant',
    'park',
    'market',
    'historic_site',
    'shopping',
    'entertainment',
    'other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Preview images
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    setForm(prev => ({ ...prev, images: files }));
  };

  const removeImagePreview = (idx) => {
    setImagePreview(prev => prev.filter((_, i) => i !== idx));
    setForm(prev => ({
      ...prev,
      images: Array.from(prev.images).filter((_, i) => i !== idx)
    }));
  };

  // 📍 Handle map click to set location
  const handleMapClick = (coords) => {
    setForm(prev => ({
      ...prev,
      latitude: coords.lat,
      longitude: coords.lng
    }));
    toast.success(`📍 Location set: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
  };

  // 📍 Get current location using Geolocation API
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setForm(prev => ({
          ...prev,
          latitude,
          longitude
        }));
        // Auto-show map when location is detected
        setShowMapSection(true);
        toast.success(`📍 Current location detected: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        setLocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        toast.error('Unable to get your current location. Please check location permissions.');
        setLocating(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!form.name.trim()) {
      toast.error('Place name is required');
      return;
    }
    if (!form.description.trim()) {
      toast.error('Description is required');
      return;
    }
    if (!form.category) {
      toast.error('Please select a category');
      return;
    }
    if (!form.latitude || !form.longitude) {
      toast.error('Location (latitude & longitude) is required. Click on map or search for a place.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('category', form.category);
      
      // Send coordinates as [lng, lat] (GeoJSON format)
      formData.append('coordinates', JSON.stringify([parseFloat(form.longitude), parseFloat(form.latitude)]));

      // Append images
      if (form.images && form.images.length > 0) {
        Array.from(form.images).forEach(img => {
          formData.append('images', img);
        });
      }

      await onSubmit(formData, isEditing);
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white/12 border border-white/25 backdrop-blur-xl rounded-2xl p-6 max-w-2xl w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">
          {isEditing ? '✏️ Edit Place' : '➕ Add New Place'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-white/20 transition text-white"
        >
          <FiX size={24} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Place Name */}
        <div>
          <label className="block text-sm font-medium text-white/90 mb-2">
            📍 Place Name *
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter place name"
            className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-teal-400"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-white/90 mb-2">
            📝 Description *
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Enter a detailed description"
            rows="4"
            className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-teal-400"
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-white/90 mb-2">
            🏷️ Category *
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded-lg border border-white/30 bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-teal-400"
            required
          >
            <option value="" className="bg-slate-900 text-white">-- Select Category --</option>
            {categories.map(cat => (
              <option key={cat} value={cat} className="bg-slate-900 text-white">
                {cat.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Use Current Location Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:scale-105 transition-transform disabled:opacity-50 font-medium"
        >
          <FiMapPin size={18} />
          {locating ? '📍 Detecting Location...' : '📍 Use My Current Location'}
        </button>

        {/* Interactive Map Section */}
        <div className="border-t border-white/20 pt-4">
          <button
            type="button"
            onClick={() => setShowMapSection(!showMapSection)}
            className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-white/10 transition bg-white/5 border border-white/20"
          >
            <span className="text-sm font-medium text-white flex items-center gap-2">
              {showMapSection ? '�️ Hide Map' : '🗺️ Show Map to Select Location'}
            </span>
            <span className={`text-white/60 transition ${showMapSection ? 'rotate-180' : ''}`}>▼</span>
          </button>

          {showMapSection && (
            <div className="mt-4 space-y-3">
              <div className="p-3 rounded-lg bg-blue-500/20 border border-blue-500/50 text-blue-200 text-xs">
                💡 <strong>How to use:</strong>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Click on the map to place your pickup location marker 📍</li>
                  <li>The coordinates will auto-fill below</li>
                  <li>Red marker = Your selected location</li>
                </ul>
              </div>
              <MapComponent
                places={form.latitude && form.longitude ? [{
                  name: form.name || 'Pickup Location',
                  coordinates: [parseFloat(form.longitude), parseFloat(form.latitude)],
                  description: '📍 Your selected pickup location'
                }] : []}
                onMapClick={handleMapClick}
                editable={true}
              />
              
              {form.latitude && form.longitude && (
                <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-sm flex items-center gap-2">
                  <span>✅ Pickup location set</span>
                  <span className="text-xs">({form.latitude.toFixed(4)}, {form.longitude.toFixed(4)})</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Coordinates Section */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              📐 Latitude *
            </label>
            <input
              type="number"
              name="latitude"
              step="any"
              value={form.latitude}
              onChange={handleChange}
              placeholder="Click on map or search"
              className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-teal-400"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">
              📐 Longitude *
            </label>
            <input
              type="number"
              name="longitude"
              step="any"
              value={form.longitude}
              onChange={handleChange}
              placeholder="Click on map or search"
              className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-teal-400"
              required
            />
          </div>
        </div>

        {/* Coordinates Filled Indicator */}
        {form.latitude && form.longitude && (
          <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-sm">
            ✅ Location set: ({form.latitude.toFixed(4)}, {form.longitude.toFixed(4)})
          </div>
        )}

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-white/90 mb-2">
            🖼️ Images (Optional - Max 5 files)
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="w-full px-4 py-2 rounded-lg border border-white/30 bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
          <p className="text-xs text-white/60 mt-1">Supported: JPG, PNG, GIF, WebP</p>
        </div>

        {/* Image Preview */}
        {imagePreview.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {imagePreview.map((preview, idx) => (
              <div key={idx} className="relative group">
                <img
                  src={preview}
                  alt={`Preview ${idx + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImagePreview(idx)}
                  className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition"
                >
                  <FiX size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-white/20 border border-white/30 text-white py-2 px-4 rounded-lg hover:bg-white/30 transition font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white py-2 px-4 rounded-lg hover:scale-105 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <FiLoader className="animate-spin" size={18} />
                {isEditing ? 'Updating...' : 'Adding...'}
              </>
            ) : (
              <>{isEditing ? '✏️ Update Place' : '➕ Add Place'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PlaceForm;

