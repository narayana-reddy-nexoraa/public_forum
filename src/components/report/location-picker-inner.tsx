"use client";

import { useCallback, useEffect, useRef } from "react";
import { GoogleMap } from "@react-google-maps/api";
import { HYDERABAD_CENTER, DEFAULT_ZOOM } from "@/lib/map-utils";

interface Props {
  latitude: number | null;
  longitude: number | null;
  onLocationChange: (lat: number, lng: number) => void;
}

const containerStyle = { width: "100%", height: "100%" };

export function LocationPickerInner({ latitude, longitude, onLocationChange }: Props) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  const center = latitude && longitude
    ? { lat: latitude, lng: longitude }
    : { lat: HYDERABAD_CENTER[0], lng: HYDERABAD_CENTER[1] };

  const zoom = latitude && longitude ? 16 : DEFAULT_ZOOM;

  const placeMarker = useCallback(
    (position: google.maps.LatLng | google.maps.LatLngLiteral) => {
      const map = mapRef.current;
      if (!map) return;

      if (markerRef.current) {
        markerRef.current.setPosition(position);
      } else {
        markerRef.current = new google.maps.Marker({
          position,
          map,
          draggable: true,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: "#ef4444",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
            scale: 10,
          },
        });

        markerRef.current.addListener("dragend", () => {
          const pos = markerRef.current!.getPosition();
          if (pos) onLocationChange(pos.lat(), pos.lng());
        });
      }

      const lat = position instanceof google.maps.LatLng ? position.lat() : position.lat;
      const lng = position instanceof google.maps.LatLng ? position.lng() : position.lng;
      onLocationChange(lat, lng);
    },
    [onLocationChange]
  );

  const onLoad = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;

      if (latitude && longitude) {
        placeMarker({ lat: latitude, lng: longitude });
      }

      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (e.latLng) placeMarker(e.latLng);
      });
    },
    [latitude, longitude, placeMarker]
  );

  useEffect(() => {
    return () => {
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
    };
  }, []);

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={zoom}
      onLoad={onLoad}
      options={{
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: true,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      }}
    />
  );
}
