"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Flame, MapPin, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORY_LABELS, type IssueCategory } from "@/lib/types/database";

interface MapControlsProps {
  showHeatMap: boolean;
  onToggleHeatMap: () => void;
  selectedCategory: IssueCategory | "all";
  onCategoryChange: (category: IssueCategory | "all") => void;
  timeFilter: "7d" | "30d" | "all";
  onTimeFilterChange: (filter: "7d" | "30d" | "all") => void;
}

export function MapControls({
  showHeatMap, onToggleHeatMap,
  selectedCategory, onCategoryChange,
  timeFilter, onTimeFilterChange,
}: MapControlsProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-2">
      {/* Toggle button row */}
      <div className="flex gap-2">
        <button
          onClick={onToggleHeatMap}
          className="h-9 px-3 rounded-xl bg-white/80 backdrop-blur-xl shadow-lg border border-white/20 flex items-center gap-1.5 text-sm font-medium hover:bg-white/95 transition-all active:scale-95"
        >
          {showHeatMap ? (
            <Flame className="h-4 w-4 text-orange-500" />
          ) : (
            <MapPin className="h-4 w-4 text-primary" />
          )}
          {showHeatMap ? "Heat" : "Pins"}
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="h-9 w-9 rounded-xl bg-white/80 backdrop-blur-xl shadow-lg border border-white/20 flex items-center justify-center hover:bg-white/95 transition-all active:scale-95"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Filter panel */}
      <div
        className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 overflow-hidden transition-all duration-300 ease-out ${
          collapsed ? "w-0 opacity-0 p-0 border-0 shadow-none" : "w-[210px] opacity-100 p-3"
        }`}
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
          <SlidersHorizontal className="h-3 w-3" />
          Filters
        </p>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <Badge
            variant={selectedCategory === "all" ? "default" : "outline"}
            className="cursor-pointer text-xs rounded-lg transition-all hover:scale-105 active:scale-95"
            onClick={() => onCategoryChange("all")}
          >
            All
          </Badge>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <Badge
              key={key}
              variant={selectedCategory === key ? "default" : "outline"}
              className="cursor-pointer text-xs rounded-lg transition-all hover:scale-105 active:scale-95"
              onClick={() => onCategoryChange(key as IssueCategory)}
            >
              {label}
            </Badge>
          ))}
        </div>

        <div className="h-px bg-border/50 mb-2.5" />

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Time
        </p>
        <div className="flex gap-1.5">
          {(["7d", "30d", "all"] as const).map((t) => (
            <button
              key={t}
              className={`flex-1 text-xs font-medium py-1.5 rounded-lg transition-all ${
                timeFilter === t
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
              onClick={() => onTimeFilterChange(t)}
            >
              {t === "7d" ? "7d" : t === "30d" ? "30d" : "All"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
