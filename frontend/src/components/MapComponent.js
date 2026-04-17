// src/components/MapComponent.js
import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

/**
 * Enhanced MapComponent with:
 * ✓ Click-to-place markers
 * ✓ Google Places Autocomplete
 * ✓ InfoWindow with place details
 * ✓ Dynamic marker management
 * ✓ Smooth map animations
 */

function InnerMap({ 
  center = { lat: 22.0797, lng: 82.1409 }, 
  zoom = 10, 
  places = [],
  onMarkerClick = null,
  onMapClick = null,
  onPlaceSearch = null,
  editable = false,
  showAddPlaceCursor = false,
  selectedMarker = null
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const searchBoxRef = useRef(null);
  const markersRef = useRef([]);
  const selectedLocationMarkerRef = useRef(null);  const searchResultMarkerRef = useRef(null);  const infoWindowRef = useRef(null);  const prevZoomRef = useRef(zoom);  const addPlaceCursor = 'url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22%3E%3Cpath d=%22M16 0C9.372 0 4 5.372 4 12c0 8 12 20 12 20s12-12 12-20C28 5.372 22.628 0 16 0zm0 17.5c-3.04 0-5.5-2.46-5.5-5.5S12.96 6.5 16 6.5s5.5 2.46 5.5 5.5-2.46 5.5-5.5 5.5z%22 fill=%22%23ef4444%22/%3E%3C/svg%3E") 16 32, pointer';

  // 🗺️ Initialize map
  useEffect(() => {
    if (!containerRef.current) return;

    if (!mapRef.current) {
      // Check if Google Maps API is loaded
      if (!window.google || !window.google.maps) {
        console.warn('Google Maps API not yet available');
        return;
      }

      mapRef.current = new window.google.maps.Map(containerRef.current, {
        center,
        zoom,
        styles: [
          {
            featureType: 'all',
            elementType: 'geometry',
            stylers: [
              { saturation: -10 },
              { lightness: 10 },
              { gamma: 0.9 }
            ]
          },
          {
            featureType: 'water',
            elementType: 'geometry.fill',
            stylers: [{ color: '#a0d8ef' }]
          },
          {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ lightness: 20 }, { visibility: 'simplified' }]
          },
          {
            featureType: 'poi',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#9ca5b3' }]
          }
        ],
        disableDefaultUI: false,
        streetViewControl: false,
        mapTypeControl: false,
        draggableCursor: showAddPlaceCursor ? addPlaceCursor : 'grab',
        draggingCursor: showAddPlaceCursor ? addPlaceCursor : 'grabbing'
      });

      // 📍 Handle map clicks to place markers (if editable)
      if (editable) {
        mapRef.current.addListener('click', (event) => {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();
          if (onMapClick) {
            onMapClick({ lat, lng });
          }
        });
      }
    }

    if (mapRef.current) {
      const currentCenter = mapRef.current.getCenter();
      if (currentCenter) {
        const currentLat = currentCenter.lat();
        const currentLng = currentCenter.lng();
        if (currentLat !== Number(center.lat) || currentLng !== Number(center.lng)) {
          mapRef.current.panTo(center);
        }
      }

      if (zoom !== prevZoomRef.current) {
        mapRef.current.setZoom(zoom);
        prevZoomRef.current = zoom;
      }

      mapRef.current.setOptions({
        draggableCursor: showAddPlaceCursor ? addPlaceCursor : 'grab',
        draggingCursor: showAddPlaceCursor ? addPlaceCursor : 'grabbing'
      });

      if (mapRef.current.getDiv()) {
        mapRef.current.getDiv().style.cursor = showAddPlaceCursor ? addPlaceCursor : '';
      }
    }
  }, [center, zoom, editable, onMapClick, showAddPlaceCursor, addPlaceCursor]);

  // 📍 Render markers from places array
  useEffect(() => {
    if (!mapRef.current) return;

    // Check if Google Maps is available
    if (!window.google || !window.google.maps) {
      console.warn('Google Maps API not available for markers');
      return;
    }

    // Clear old markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Add new markers
    places.forEach((place) => {
      let position;
      
      // Try different coordinate formats
      if (Array.isArray(place.coordinates)) {
        position = { lat: Number(place.coordinates[1]), lng: Number(place.coordinates[0]) };
      } else if (Array.isArray(place.location?.coordinates)) {
        position = { lat: Number(place.location.coordinates[1]), lng: Number(place.location.coordinates[0]) };
      } else if (place.coordinates?.lat !== undefined) {
        position = { lat: Number(place.coordinates.lat), lng: Number(place.coordinates.lng) };
      } else {
        return;
      }

      // Use red markers for all locations
      const marker = new window.google.maps.Marker({
        position,
        map: mapRef.current,
        title: place.name,
        icon: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
      });

      marker.placeData = place; // Store place data on marker

      // 📌 Click handler for marker
      marker.addListener('click', () => {
        // Close previous info window
        if (infoWindowRef.current) {
          infoWindowRef.current.close();
        }

        // Create info window with rich content
        const infoContent = document.createElement('div');
        infoContent.style.fontFamily = 'Arial, sans-serif';
        infoContent.style.maxWidth = '250px';
        infoContent.innerHTML = `
          <div style="padding: 12px; color: #333;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #1f2937;">
              ${place.name || 'Unnamed Place'}
            </h3>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              📍 <strong>Lat:</strong> ${position.lat.toFixed(4)}, <strong>Lng:</strong> ${position.lng.toFixed(4)}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>Category:</strong> ${place.category || 'N/A'}
            </p>
            ${place.description ? `<p style="margin: 8px 0; font-size: 13px; color: #666;">${place.description}</p>` : ''}
            ${place.status ? `<p style="margin: 4px 0; font-size: 11px; padding: 4px 8px; background-color: 
              ${place.status === 'approved' ? '#d1fae5' : place.status === 'pending' ? '#fef3c7' : '#fee2e2'};
              color: ${place.status === 'approved' ? '#065f46' : place.status === 'pending' ? '#92400e' : '#991b1b'};
              border-radius: 4px; display: inline-block;">
              Status: ${place.status?.toUpperCase() || 'N/A'}
            </p>` : ''}
            <a href="https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:10px;padding:8px 12px;background:#ef4444;color:#fff;border-radius:6px;text-decoration:none;font-size:13px;">
              Get directions
            </a>
          </div>
        `;

        infoWindowRef.current = new window.google.maps.InfoWindow({
          content: infoContent
        });

        infoWindowRef.current.open(mapRef.current, marker);
        
        // Trigger callback
        if (onMarkerClick) {
          onMarkerClick(place);
        }
      });

      markersRef.current.push(marker);
    });
  }, [places, onMarkerClick]);

  // � Render selected location marker when clicking on the map
  useEffect(() => {
    if (!mapRef.current) return;
    if (!window.google || !window.google.maps) return;

    if (selectedLocationMarkerRef.current) {
      selectedLocationMarkerRef.current.setMap(null);
      selectedLocationMarkerRef.current = null;
    }

    if (selectedMarker && selectedMarker.lat !== undefined && selectedMarker.lng !== undefined) {
      selectedLocationMarkerRef.current = new window.google.maps.Marker({
        position: {
          lat: Number(selectedMarker.lat),
          lng: Number(selectedMarker.lng)
        },
        map: mapRef.current,
        title: 'Selected location',
        icon: 'https://maps.google.com/mapfiles/ms/icons/red-pushpin.png',
        zIndex: 999
      });
    }
  }, [selectedMarker]);

  // �🔍 Initialize Google Places Autocomplete only when search is enabled
  useEffect(() => {
    if (!onPlaceSearch || !searchBoxRef.current || !mapRef.current) return;

    // Wait for Google Maps to be available
    if (!window.google || !window.google.maps || !window.google.maps.places) {
      console.warn('Google Maps API not yet loaded');
      return;
    }

    try {
      const autocomplete = new window.google.maps.places.Autocomplete(searchBoxRef.current, {
        types: ['geocode']
      });

      autocomplete.bindTo('bounds', mapRef.current);

      const listener = autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        
        if (!place.geometry) {
          alert('Please select a valid place');
          return;
        }

        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();

        // Smoothly pan to location
        mapRef.current.panTo({ lat, lng });
        mapRef.current.setZoom(15);

        // Show a search result marker on the map
        if (searchResultMarkerRef.current) {
          searchResultMarkerRef.current.setMap(null);
        }
        searchResultMarkerRef.current = new window.google.maps.Marker({
          position: { lat, lng },
          map: mapRef.current,
          title: place.name || 'Search Result',
          icon: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
        });

        // Notify parent component
        onPlaceSearch({
          name: place.name,
          lat,
          lng,
          formatted_address: place.formatted_address
        });

        // Clear search
        searchBoxRef.current.value = '';
      });

      return () => {
        window.google.maps.event.removeListener(listener);
      };
    } catch (error) {
      console.error('Autocomplete initialization error:', error);
    }
  }, [onPlaceSearch]);

  return (
    <div style={{ width: '100%' }}>
      {onPlaceSearch && (
        <input
          ref={searchBoxRef}
          type="text"
          placeholder="🔍 Search for a place..."
          style={{
            width: '100%',
            padding: '12px 16px',
            marginBottom: '8px',
            fontSize: '14px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            fontFamily: 'Arial, sans-serif',
            boxSizing: 'border-box'
          }}
        />
      )}
      
      {/* Map Container */}
      <div 
        ref={containerRef} 
        style={{ 
          width: '100%', 
          height: '500px',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          cursor: showAddPlaceCursor ? addPlaceCursor : 'auto'
        }} 
      />
    </div>
  );
}

function renderStatus(status) {
  if (status === Status.LOADING) return <div style={{ padding: '20px', textAlign: 'center' }}>📍 Loading Google Maps...</div>;
  if (status === Status.FAILURE) return (
    <div style={{ padding: '20px', color: 'red', textAlign: 'center' }}>
      ❌ Failed to load Google Maps.
      <div style={{ marginTop: '8px', color: '#f8d7da' }}>
        Check your API key in <code>REACT_APP_GOOGLE_MAPS_API_KEY</code>, enable the Maps JavaScript API and Places API, and allow your current host in the Google Cloud console.
      </div>
    </div>
  );
  return null;
}

/**
 * MapComponent - Reusable map wrapper
 * @param {Array} places - Array of place objects with coordinates
 * @param {Function} onMarkerClick - Callback when marker is clicked
 * @param {Function} onMapClick - Callback when map is clicked (editable mode)
 * @param {Function} onPlaceSearch - Callback when place is searched
 * @param {Boolean} editable - Enable click-to-place functionality
 * @param {Object} selectedMarker - Currently selected marker
 */
export default function MapComponent({ 
  places = [], 
  onMarkerClick = null,
  onMapClick = null,
  onPlaceSearch = null,
  editable = false,
  selectedMarker = null
}) {
  const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div style={{ 
        padding: '20px', 
        backgroundColor: '#fee2e2', 
        color: '#991b1b',
        borderRadius: '8px',
        border: '1px solid #fecaca'
      }}>
        ❌ <strong>Google Maps API key missing.</strong> Add REACT_APP_GOOGLE_MAPS_API_KEY to your .env file and restart the app.
      </div>
    );
  }

  const center = places.length
    ? (Array.isArray(places[0].coordinates)
        ? { lat: Number(places[0].coordinates[1]), lng: Number(places[0].coordinates[0]) }
        : Array.isArray(places[0].location?.coordinates)
        ? { lat: Number(places[0].location.coordinates[1]), lng: Number(places[0].location.coordinates[0]) }
        : { lat: Number(places[0].coordinates?.lat ?? 22.0797), lng: Number(places[0].coordinates?.lng ?? 82.1409) })
    : { lat: 22.0797, lng: 82.1409 };

  return (
    <Wrapper apiKey={apiKey} render={renderStatus} libraries={['places']} version="weekly">
      <InnerMap 
        center={center} 
        zoom={places.length > 0 ? 12 : 10} 
        places={places}
        onMarkerClick={onMarkerClick}
        onMapClick={onMapClick}
        onPlaceSearch={onPlaceSearch}
        editable={editable}
        selectedMarker={selectedMarker}
      />
    </Wrapper>
  );
}
