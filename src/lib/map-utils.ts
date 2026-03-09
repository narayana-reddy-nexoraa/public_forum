// Hyderabad center coordinates
export const HYDERABAD_CENTER: [number, number] = [17.385, 78.4867];
export const DEFAULT_ZOOM = 12;
export const MIN_ZOOM = 10;
export const MAX_ZOOM = 18;

// Hyderabad bounding box (rough GHMC limits)
export const HYDERABAD_BOUNDS: [[number, number], [number, number]] = [
  [17.2, 78.2],  // Southwest
  [17.6, 78.7],  // Northeast
];

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    roads: "#ef4444",
    drainage: "#3b82f6",
    water: "#06b6d4",
    garbage: "#84cc16",
    streetlights: "#eab308",
    safety: "#f97316",
    vehicle_breakdown: "#8b5cf6",
    pipe_leakage: "#14b8a6",
    other: "#6b7280",
  };
  return colors[category] || colors.other;
}

export function getClusterColor(count: number): string {
  if (count >= 50) return "#ef4444";  // red
  if (count >= 20) return "#f97316";  // orange
  return "#eab308";                    // yellow
}
