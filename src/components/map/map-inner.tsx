"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GoogleMap, HeatmapLayer, InfoWindow } from "@react-google-maps/api";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Issue } from "@/lib/types/database";
import {
  HYDERABAD_CENTER, DEFAULT_ZOOM, MIN_ZOOM, MAX_ZOOM,
  getCategoryColor,
} from "@/lib/map-utils";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/types/database";

interface MapInnerProps {
  issues: Issue[];
  onBoundsChange?: (bounds: { north: number; south: number; east: number; west: number }) => void;
  onIssueClick?: (issue: Issue) => void;
  showHeatMap?: boolean;
}

const MAP_STYLES: google.maps.MapOptions = {
  minZoom: MIN_ZOOM,
  maxZoom: MAX_ZOOM,
  restriction: {
    latLngBounds: {
      north: 17.6,
      south: 17.2,
      east: 78.7,
      west: 78.2,
    },
    strictBounds: false,
  },
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  zoomControlOptions: {
    position: typeof google !== "undefined" ? google.maps.ControlPosition.RIGHT_TOP : 8,
  },
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }],
    },
  ],
};

const containerStyle = { width: "100%", height: "100%" };
const center = { lat: HYDERABAD_CENTER[0], lng: HYDERABAD_CENTER[1] };

export function MapInner({ issues, onBoundsChange, onIssueClick, showHeatMap }: MapInnerProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const googleMarkersRef = useRef<google.maps.Marker[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onIdle = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = map.getBounds();
    if (!bounds) return;
    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    onBoundsChange?.({
      north: ne.lat(),
      south: sw.lat(),
      east: ne.lng(),
      west: sw.lng(),
    });
  }, [onBoundsChange]);

  // Manage markers and clustering
  useEffect(() => {
    const map = mapRef.current;
    if (!map || showHeatMap) {
      // Clear markers when switching to heat map
      if (clustererRef.current) {
        clustererRef.current.clearMarkers();
        clustererRef.current = null;
      }
      googleMarkersRef.current.forEach((m) => m.setMap(null));
      googleMarkersRef.current = [];
      return;
    }

    // Clear old markers
    if (clustererRef.current) {
      clustererRef.current.clearMarkers();
      clustererRef.current = null;
    }
    googleMarkersRef.current.forEach((m) => m.setMap(null));
    googleMarkersRef.current = [];

    // Create markers
    const markers = issues.map((issue) => {
      const marker = new google.maps.Marker({
        position: { lat: issue.latitude, lng: issue.longitude },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: getCategoryColor(issue.category),
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
          scale: 12,
        },
        label: {
          text: CATEGORY_ICONS[issue.category],
          fontSize: "14px",
        },
        title: issue.title,
      });

      marker.addListener("click", () => {
        setSelectedIssue(issue);
        onIssueClick?.(issue);
      });

      return marker;
    });

    googleMarkersRef.current = markers;

    // Create clusterer
    clustererRef.current = new MarkerClusterer({
      map,
      markers,
      renderer: {
        render: ({ count, position }) => {
          const color = count >= 50 ? "#ef4444" : count >= 20 ? "#f97316" : "#eab308";
          return new google.maps.Marker({
            position,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: color,
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
              scale: 20,
            },
            label: {
              text: String(count),
              color: "white",
              fontWeight: "bold",
              fontSize: "13px",
            },
            zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
          });
        },
      },
    });

    return () => {
      if (clustererRef.current) {
        clustererRef.current.clearMarkers();
        clustererRef.current = null;
      }
      googleMarkersRef.current.forEach((m) => m.setMap(null));
      googleMarkersRef.current = [];
    };
  }, [issues, showHeatMap, onIssueClick]);

  // Heat map data
  const heatmapData = showHeatMap
    ? issues.map((i) => new google.maps.LatLng(i.latitude, i.longitude))
    : [];

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={DEFAULT_ZOOM}
      onLoad={onLoad}
      onIdle={onIdle}
      options={MAP_STYLES}
    >
      {showHeatMap && heatmapData.length > 0 && (
        <HeatmapLayer
          data={heatmapData}
          options={{
            radius: 30,
            opacity: 0.7,
            gradient: [
              "rgba(255,255,178,0)",
              "rgba(255,255,178,1)",
              "rgba(253,141,60,1)",
              "rgba(240,59,32,1)",
              "rgba(189,0,38,1)",
              "rgba(128,0,38,1)",
            ],
          }}
        />
      )}

      {selectedIssue && (
        <InfoWindow
          position={{ lat: selectedIssue.latitude, lng: selectedIssue.longitude }}
          onCloseClick={() => setSelectedIssue(null)}
        >
          <div style={{ minWidth: 200, padding: 4 }}>
            <strong>{selectedIssue.title}</strong>
            <p style={{ margin: "4px 0", fontSize: 13, color: "#666" }}>
              {CATEGORY_LABELS[selectedIssue.category]}
            </p>
            <p style={{ margin: "4px 0", fontSize: 13 }}>
              {selectedIssue.upvote_count} upvotes
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
