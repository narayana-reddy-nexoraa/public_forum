"use client";

import { useLoadScript } from "@react-google-maps/api";
import { MapInner } from "./map-inner";
import type { Issue } from "@/lib/types/database";

const LIBRARIES: ("visualization")[] = ["visualization"];

interface MapContainerProps {
  issues: Issue[];
  onBoundsChange?: (bounds: { north: number; south: number; east: number; west: number }) => void;
  onIssueClick?: (issue: Issue) => void;
  showHeatMap?: boolean;
}

export function MapContainer(props: MapContainerProps) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: LIBRARIES,
  });

  if (loadError) {
    return (
      <div className="w-full h-full bg-muted flex items-center justify-center">
        <p className="text-destructive text-sm">Failed to load Google Maps</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-muted animate-pulse flex items-center justify-center">
        <p className="text-muted-foreground">Loading map...</p>
      </div>
    );
  }

  return <MapInner {...props} />;
}
