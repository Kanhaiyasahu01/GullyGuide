// src/components/MapComponent.js
import React, { useEffect, useRef } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

function InnerMap({ center = { lat: 22.0797, lng: 82.1409 }, zoom = 10, places = [] }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // initialize map once
    if (!mapRef.current) {
      mapRef.current = new window.google.maps.Map(containerRef.current, {
        center,
        zoom,
      });
    }

    // update center/zoom
    mapRef.current.setCenter(center);
    mapRef.current.setZoom(zoom);

    // clear old markers
    if (mapRef.current._markers) {
      mapRef.current._markers.forEach((m) => m.setMap(null));
    }
    mapRef.current._markers = [];

    // add new markers
    places.forEach((place, idx) => {
      // supports place.coordinates as [lng, lat] or { lat, lng }
      let position;
      if (Array.isArray(place.coordinates)) {
        position = { lat: Number(place.coordinates[1]), lng: Number(place.coordinates[0]) };
      } else if (place.coordinates && place.coordinates.lat !== undefined) {
        position = { lat: Number(place.coordinates.lat), lng: Number(place.coordinates.lng) };
      } else {
        position = { lat: center.lat, lng: center.lng };
      }

      const marker = new window.google.maps.Marker({
        position,
        map: mapRef.current,
        title: place.name || `Place ${idx + 1}`,
      });

      if (place.name || place.description) {
        const info = new window.google.maps.InfoWindow({
          content: `<div style="max-width:220px"><strong>${place.name || ''}</strong><div>${place.description || ''}</div></div>`,
        });
        marker.addListener('click', () => info.open(mapRef.current, marker));
      }

      mapRef.current._markers.push(marker);
    });

    return () => {
      if (mapRef.current && mapRef.current._markers) {
        mapRef.current._markers.forEach((m) => m.setMap(null));
        mapRef.current._markers = [];
      }
    };
  }, [center, zoom, places]);

  return <div ref={containerRef} style={{ width: '100%', height: '400px' }} />;
}

function renderStatus(status) {
  if (status === Status.LOADING) return <div>Loading Google Maps...</div>;
  if (status === Status.FAILURE) return <div>Failed to load Google Maps</div>;
  return null;
}

export default function MapComponent({ places = [] }) {
  // CRA requires REACT_APP_ prefix for env vars
  const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return <div style={{ color: 'red' }}>Google Maps API key missing. Add REACT_APP_GOOGLE_MAPS_API_KEY to your .env</div>;
  }

  // derive center from first place if available
  const center = places.length
    ? (Array.isArray(places[0].coordinates)
        ? { lat: Number(places[0].coordinates[1]), lng: Number(places[0].coordinates[0]) }
        : { lat: Number(places[0].coordinates?.lat ?? 22.0797), lng: Number(places[0].coordinates?.lng ?? 82.1409) })
    : { lat: 22.0797, lng: 82.1409 };

  return (
    <Wrapper apiKey={apiKey} render={renderStatus}>
      <InnerMap center={center} zoom={10} places={places} />
    </Wrapper>
  );
}
