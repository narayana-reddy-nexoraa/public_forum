"use client";

import { useLoadScript } from "@react-google-maps/api";
import { LocationPickerInner } from "./location-picker-inner";

interface LocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  onLocationChange: (lat: number, lng: number) => void;
}

export function LocationPicker(props: LocationPickerProps) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  if (loadError) {
    return (
      <div className="w-full h-[250px] rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
        <p className="text-destructive text-sm">Failed to load map</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-[250px] rounded-lg overflow-hidden border bg-muted animate-pulse flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] rounded-lg overflow-hidden border">
      <LocationPickerInner {...props} />
    </div>
  );
}
